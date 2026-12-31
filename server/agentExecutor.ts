import { createHash, timingSafeEqual } from "node:crypto";
import { TRPCError } from "@trpc/server";
import {
  AGENT_EXECUTOR_LIMITS,
  buildReminderDraft,
  canonicalJson,
  effectSummary,
  normaliseEffect,
  type AgentExecutorApprovalItem,
  type AgentExecutorAttendanceSummary,
  type AgentExecutorEffect,
  type AgentExecutorFeesSummary,
  type AgentExecutorStatus,
} from "@shared/agentExecutorCore";
import * as db from "./db";
import type { AgentExecutorStoredApproval } from "./db/core";

export type AgentExecutorMembership = {
  schoolId: number;
  schoolName: string;
  role: string;
};

export type AgentExecutorDeps = {
  listMemberships: (userId: number) => Promise<AgentExecutorMembership[]>;
  feesSummary: (schoolId: number) => Promise<AgentExecutorFeesSummary>;
  attendanceSummary: (
    schoolId: number
  ) => Promise<AgentExecutorAttendanceSummary>;
  createApproval: typeof db.createAgentExecutorApproval;
  getApproval: typeof db.getAgentExecutorApproval;
  listApprovals: typeof db.listAgentExecutorApprovals;
  decideApproval: typeof db.decideAgentExecutorApproval;
  recordAudit: typeof db.recordSecurityAuditEvent;
  listAudit: typeof db.listAgentExecutorAuditEvents;
  now: () => Date;
};

export const defaultAgentExecutorDeps: AgentExecutorDeps = {
  listMemberships: async userId =>
    (await db.listUserSchools(userId)).map(school => ({
      schoolId: school.id,
      schoolName: school.name,
      role: school.role,
    })),
  feesSummary: db.getAgentExecutorFeesSummary,
  attendanceSummary: db.getAgentExecutorAttendanceSummary,
  createApproval: db.createAgentExecutorApproval,
  getApproval: db.getAgentExecutorApproval,
  listApprovals: db.listAgentExecutorApprovals,
  decideApproval: db.decideAgentExecutorApproval,
  recordAudit: db.recordSecurityAuditEvent,
  listAudit: db.listAgentExecutorAuditEvents,
  now: () => new Date(),
};

export function effectHash(effect: AgentExecutorEffect): string {
  return createHash("sha256").update(canonicalJson(effect)).digest("hex");
}

function hashMatches(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

type StoredInput = {
  kind: "agent_executor_approval";
  version: 1;
  effect: AgentExecutorEffect;
  effectHash: string;
  expiresAt: string;
  summary: string;
};

function toItem(row: AgentExecutorStoredApproval): AgentExecutorApprovalItem {
  const stored = row.input as unknown as StoredInput;
  const status: AgentExecutorStatus =
    row.status === "ready_for_review"
      ? "pending"
      : row.status === "approved"
        ? "approved_not_executed"
        : row.status === "cancelled"
          ? "rejected"
          : row.failureCode === "expired"
            ? "expired"
            : "blocked";
  return {
    id: row.id,
    schoolId: row.schoolId,
    requestedBy: row.createdBy,
    actionType: stored.effect.actionType,
    summary: stored.summary,
    effect: stored.effect,
    effectHash: stored.effectHash,
    idempotencyKey: row.idempotencyKey.replace(/^agent-exec:/, ""),
    status,
    expiresAt: stored.expiresAt,
    createdAt: new Date(row.createdAt).toISOString(),
    decidedBy: row.approvedBy,
    decidedAt: row.approvedAt ? new Date(row.approvedAt).toISOString() : null,
    executed: false,
  };
}

export function createAgentExecutor(deps: AgentExecutorDeps) {
  async function audit(input: {
    schoolId: number;
    actorUserId: number;
    eventType: string;
    targetId?: string | number;
    metadata?: Record<string, unknown>;
  }) {
    // Audit shape: action, fingerprint prefix, status and counts only.
    // Never message text, names, contact details or secrets.
    await deps.recordAudit({
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      eventType: input.eventType,
      targetType: "agent_executor",
      targetId: input.targetId,
      metadata: { executed: false, ...(input.metadata ?? {}) },
    });
  }

  /**
   * Tenant and role come from the signed in session memberships, never from
   * a client claim. A client may name a school only to choose between
   * schools it already owns; any other school, and any non owner role, is
   * refused.
   */
  async function resolveOwner(input: {
    userId: number | null;
    requestedSchoolId?: number;
  }): Promise<AgentExecutorMembership> {
    if (!input.userId) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Sign in as the school owner to use the agent executor.",
      });
    }
    const memberships = await deps.listMemberships(input.userId);
    if (input.requestedSchoolId) {
      const membership = memberships.find(
        item => item.schoolId === input.requestedSchoolId
      );
      if (!membership) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "That school is not in your signed in memberships.",
        });
      }
      if (membership.role !== "owner") {
        await audit({
          schoolId: membership.schoolId,
          actorUserId: input.userId,
          eventType: "agent_executor_access_denied",
          metadata: { role: membership.role, reason: "owner_only" },
        });
        throw new TRPCError({
          code: "FORBIDDEN",
          message:
            "Only the school owner can use the agent executor. Staff, teacher, finance, parent and student roles are refused.",
        });
      }
      return membership;
    }
    const owned = memberships.filter(item => item.role === "owner");
    if (owned.length === 0) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message:
          "Only the school owner can use the agent executor. No owned school was found for this account.",
      });
    }
    if (owned.length > 1) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message:
          "This account owns more than one school. Choose the school first, then open the agent executor again.",
      });
    }
    return owned[0];
  }

  async function expireIfNeeded(
    row: AgentExecutorStoredApproval,
    actorUserId: number
  ): Promise<AgentExecutorStoredApproval> {
    const stored = row.input as unknown as StoredInput;
    if (
      row.status !== "ready_for_review" ||
      new Date(stored.expiresAt).getTime() > deps.now().getTime()
    ) {
      return row;
    }
    const decided = await deps.decideApproval({
      schoolId: row.schoolId,
      approvalId: row.id,
      actorUserId,
      nextStatus: "blocked",
      failureCode: "expired",
      eventLabel: "Agent executor request expired before an owner decision.",
    });
    await audit({
      schoolId: row.schoolId,
      actorUserId,
      eventType: "agent_executor_approval_expired",
      targetId: row.id,
      metadata: {
        actionType: stored.effect.actionType,
        fingerprint: stored.effectHash.slice(0, 12),
        status: "expired",
      },
    });
    return decided ?? row;
  }

  return {
    async overview(input: { userId: number | null; schoolId?: number }) {
      const owner = await resolveOwner({
        userId: input.userId,
        requestedSchoolId: input.schoolId,
      });
      const [fees, attendance, approvals, auditTrail] = await Promise.all([
        deps.feesSummary(owner.schoolId),
        deps.attendanceSummary(owner.schoolId),
        deps.listApprovals(owner.schoolId),
        deps.listAudit(owner.schoolId, 40),
      ]);
      const items: AgentExecutorApprovalItem[] = [];
      for (const row of approvals) {
        items.push(toItem(await expireIfNeeded(row, input.userId!)));
      }
      await audit({
        schoolId: owner.schoolId,
        actorUserId: input.userId!,
        eventType: "agent_executor_summary_read",
        metadata: {
          invoiceCount: fees.invoiceCount,
          attendanceRecordCount: attendance.recordCount,
          pendingCount: items.filter(item => item.status === "pending")
            .length,
        },
      });
      return {
        school: { id: owner.schoolId, name: owner.schoolName, role: "owner" as const },
        fees,
        attendance,
        approvals: items,
        auditTrail: auditTrail.map(event => ({
          id: event.id,
          eventType: event.eventType,
          targetId: event.targetId,
          metadata: event.metadata,
          occurredAt: new Date(event.occurredAt).toISOString(),
        })),
        limits: [...AGENT_EXECUTOR_LIMITS],
        durable: true as const,
        storageNote:
          "Approval queue and audit trail use the existing NSOS automation and security audit records for this school. No new table was added.",
      };
    },

    async draftReminder(input: {
      userId: number | null;
      schoolId?: number;
      tone?: "gentle" | "firm";
    }) {
      const owner = await resolveOwner({
        userId: input.userId,
        requestedSchoolId: input.schoolId,
      });
      const fees = await deps.feesSummary(owner.schoolId);
      const draft = buildReminderDraft({
        schoolName: owner.schoolName,
        fees,
        tone: input.tone,
      });
      await audit({
        schoolId: owner.schoolId,
        actorUserId: input.userId!,
        eventType: "agent_executor_draft_created",
        metadata: {
          draftKind: "fee_reminder",
          tone: input.tone ?? "gentle",
          openInvoiceCount:
            fees.issuedCount + fees.partialCount + fees.overdueCount,
          sent: false,
        },
      });
      return { schoolId: owner.schoolId, ...draft };
    },

    async requestApproval(input: {
      userId: number | null;
      schoolId?: number;
      actionType: string;
      params: Record<string, unknown>;
      idempotencyKey: string;
      ttlHours?: number;
    }) {
      const owner = await resolveOwner({
        userId: input.userId,
        requestedSchoolId: input.schoolId,
      });
      let effect: AgentExecutorEffect;
      try {
        effect = normaliseEffect({
          actionType: input.actionType,
          params: input.params,
        });
      } catch (error) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            error instanceof Error ? error.message : "That effect is not allowed.",
        });
      }
      const key = input.idempotencyKey.trim();
      if (key.length < 8 || key.length > 80) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Provide an idempotency reference between 8 and 80 characters.",
        });
      }
      const ttlHours = Math.min(Math.max(input.ttlHours ?? 72, 1), 168);
      const hash = effectHash(effect);
      const summary = effectSummary(effect);
      const stored: StoredInput = {
        kind: "agent_executor_approval",
        version: 1,
        effect,
        effectHash: hash,
        expiresAt: new Date(
          deps.now().getTime() + ttlHours * 3_600_000
        ).toISOString(),
        summary,
      };
      const { row, created } = await deps.createApproval({
        schoolId: owner.schoolId,
        createdBy: input.userId!,
        summary,
        storedInput: stored as unknown as Record<string, unknown>,
        idempotencyKey: `agent-exec:${key}`,
      });
      const existing = row.input as unknown as StoredInput;
      if (!created && !hashMatches(existing.effectHash, hash)) {
        throw new TRPCError({
          code: "CONFLICT",
          message:
            "That idempotency reference was already used for a different effect. Use a new reference for a new request.",
        });
      }
      if (created) {
        await audit({
          schoolId: owner.schoolId,
          actorUserId: input.userId!,
          eventType: "agent_executor_approval_requested",
          targetId: row.id,
          metadata: {
            actionType: effect.actionType,
            fingerprint: hash.slice(0, 12),
            status: "pending",
            ttlHours,
          },
        });
      }
      return { item: toItem(await expireIfNeeded(row, input.userId!)), created };
    },

    async decide(input: {
      userId: number | null;
      schoolId?: number;
      approvalId: number;
      decision: "approve" | "reject";
      expectedEffectHash?: string;
    }) {
      const owner = await resolveOwner({
        userId: input.userId,
        requestedSchoolId: input.schoolId,
      });
      const found = await deps.getApproval({
        schoolId: owner.schoolId,
        approvalId: input.approvalId,
      });
      if (!found) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "That approval item is not in this school queue.",
        });
      }
      const row = await expireIfNeeded(found, input.userId!);
      const item = toItem(row);
      if (item.status === "expired") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "That approval item has expired. Create a fresh request so the owner reviews current numbers.",
        });
      }
      if (item.status !== "pending") {
        return { item, alreadyDecided: true as const };
      }
      const stored = row.input as unknown as StoredInput;
      const recomputed = effectHash(stored.effect);
      const tampered =
        !hashMatches(recomputed, stored.effectHash) ||
        (input.expectedEffectHash !== undefined &&
          !hashMatches(input.expectedEffectHash, stored.effectHash));
      if (tampered) {
        const blocked = await deps.decideApproval({
          schoolId: owner.schoolId,
          approvalId: row.id,
          actorUserId: input.userId!,
          nextStatus: "blocked",
          failureCode: "effect_hash_mismatch",
          eventLabel:
            "Agent executor request was blocked because the effect fingerprint changed.",
        });
        await audit({
          schoolId: owner.schoolId,
          actorUserId: input.userId!,
          eventType: "agent_executor_approval_blocked",
          targetId: row.id,
          metadata: {
            actionType: stored.effect.actionType,
            fingerprint: stored.effectHash.slice(0, 12),
            reason: "effect_hash_mismatch",
            status: "blocked",
          },
        });
        throw new TRPCError({
          code: "CONFLICT",
          message: blocked
            ? "The effect fingerprint no longer matches what was queued, so the item was blocked and nothing was executed."
            : "The effect fingerprint no longer matches what was queued. Nothing was executed.",
        });
      }
      const decided = await deps.decideApproval({
        schoolId: owner.schoolId,
        approvalId: row.id,
        actorUserId: input.userId!,
        nextStatus: input.decision === "approve" ? "approved" : "cancelled",
        eventLabel:
          input.decision === "approve"
            ? "School owner approved. Not executed in this slice."
            : "School owner rejected the agent executor request.",
      });
      if (!decided) {
        const current = await deps.getApproval({
          schoolId: owner.schoolId,
          approvalId: row.id,
        });
        if (!current) throw new TRPCError({ code: "NOT_FOUND", message: "That approval item is not in this school queue." });
        return { item: toItem(current), alreadyDecided: true as const };
      }
      await audit({
        schoolId: owner.schoolId,
        actorUserId: input.userId!,
        eventType:
          input.decision === "approve"
            ? "agent_executor_approval_approved"
            : "agent_executor_approval_rejected",
        targetId: row.id,
        metadata: {
          actionType: stored.effect.actionType,
          fingerprint: stored.effectHash.slice(0, 12),
          status:
            input.decision === "approve"
              ? "approved_not_executed"
              : "rejected",
          sent: false,
          moneyMoved: false,
          deleted: false,
          exported: false,
          recordUpdated: false,
        },
      });
      return { item: toItem(decided), alreadyDecided: false as const };
    },
  };
}

export const agentExecutor = createAgentExecutor(defaultAgentExecutorDeps);
