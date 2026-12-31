import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  createAgentExecutor,
  effectHash,
  type AgentExecutorDeps,
} from "./agentExecutor";
import { canonicalJson, normaliseEffect } from "@shared/agentExecutorCore";
import type { AgentExecutorStoredApproval } from "./db/core";

const fees = {
  invoiceCount: 12,
  draftCount: 1,
  issuedCount: 4,
  partialCount: 2,
  paidCount: 4,
  overdueCount: 1,
  totalInvoicedNgn: 1_200_000,
  totalCollectedNgn: 700_000,
  totalOutstandingNgn: 500_000,
  collectionRatePercent: 58,
};
const attendance = {
  recordCount: 100,
  presentCount: 88,
  lateCount: 4,
  absentCount: 6,
  excusedCount: 2,
  attendanceRatePercent: 92,
  recentRecordCount: 20,
  recentAttendanceRatePercent: 95,
  latestAttendanceDate: "2026-12-30",
};

function makeHarness(start = new Date("2026-12-31T10:00:00.000Z")) {
  let now = start;
  let nextId = 1;
  const rows: AgentExecutorStoredApproval[] = [];
  const auditEvents: Array<Record<string, unknown>> = [];
  const memberships: Record<number, { schoolId: number; schoolName: string; role: string }[]> = {
    1: [{ schoolId: 10, schoolName: "Owner School", role: "owner" }],
    2: [{ schoolId: 10, schoolName: "Owner School", role: "staff" }],
    3: [{ schoolId: 99, schoolName: "Other School", role: "owner" }],
    4: [
      { schoolId: 10, schoolName: "Owner School", role: "owner" },
      { schoolId: 11, schoolName: "Second School", role: "owner" },
    ],
  };
  const deps: AgentExecutorDeps = {
    listMemberships: async userId => memberships[userId] ?? [],
    feesSummary: async schoolId => {
      if (schoolId !== 10 && schoolId !== 11) throw new Error("wrong tenant read");
      return fees;
    },
    attendanceSummary: async () => attendance,
    createApproval: async input => {
      const existing = rows.find(
        row =>
          row.schoolId === input.schoolId &&
          row.createdBy === input.createdBy &&
          row.idempotencyKey === input.idempotencyKey
      );
      if (existing) return { row: existing, created: false };
      const row: AgentExecutorStoredApproval = {
        id: nextId++,
        schoolId: input.schoolId,
        createdBy: input.createdBy,
        status: "ready_for_review",
        failureCode: null,
        idempotencyKey: input.idempotencyKey,
        approvedBy: null,
        approvedAt: null,
        createdAt: now,
        updatedAt: now,
        input: input.storedInput,
      };
      rows.push(row);
      return { row, created: true };
    },
    getApproval: async input =>
      rows.find(row => row.id === input.approvalId && row.schoolId === input.schoolId) ?? null,
    listApprovals: async schoolId => rows.filter(row => row.schoolId === schoolId),
    decideApproval: async input => {
      const row = rows.find(
        item => item.id === input.approvalId && item.schoolId === input.schoolId
      );
      if (!row || row.status !== "ready_for_review") return null;
      row.status = input.nextStatus;
      row.failureCode = input.failureCode ?? null;
      if (input.nextStatus === "approved") {
        row.approvedBy = input.actorUserId;
        row.approvedAt = now;
      }
      return row;
    },
    recordAudit: async input => {
      auditEvents.push({ ...input });
    },
    listAudit: async () => [],
    now: () => now,
  };
  return {
    executor: createAgentExecutor(deps),
    rows,
    auditEvents,
    setNow: (value: Date) => {
      now = value;
    },
  };
}

const sendParams = {
  channel: "whatsapp",
  audience: "fee_defaulters",
  draftText: "Kindly complete your fee payment this week. Thank you.",
};

describe("agent executor access control", () => {
  it("rejects signed out callers", async () => {
    const { executor } = makeHarness();
    await expect(executor.overview({ userId: null })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(
      executor.requestApproval({
        userId: null,
        actionType: "send_message",
        params: sendParams,
        idempotencyKey: "signed-out-1",
      })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects staff and other non owner roles", async () => {
    const { executor, auditEvents } = makeHarness();
    await expect(
      executor.overview({ userId: 2, schoolId: 10 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(executor.overview({ userId: 2 })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(
      auditEvents.some(
        event => event.eventType === "agent_executor_access_denied"
      )
    ).toBe(true);
  });

  it("rejects cross tenant school claims from another owner", async () => {
    const { executor } = makeHarness();
    await expect(
      executor.overview({ userId: 3, schoolId: 10 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      executor.draftReminder({ userId: 1, schoolId: 99 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("derives the tenant from the session for a single school owner", async () => {
    const { executor } = makeHarness();
    const overview = await executor.overview({ userId: 1 });
    expect(overview.school).toEqual({
      id: 10,
      name: "Owner School",
      role: "owner",
    });
    expect(overview.fees.totalOutstandingNgn).toBe(500_000);
    expect(overview.attendance.attendanceRatePercent).toBe(92);
    expect(JSON.stringify(overview.fees)).not.toMatch(/name/i);
  });

  it("asks a multi school owner to choose, then validates the choice", async () => {
    const { executor } = makeHarness();
    await expect(executor.overview({ userId: 4 })).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    const overview = await executor.overview({ userId: 4, schoolId: 11 });
    expect(overview.school.id).toBe(11);
  });
});

describe("agent executor drafts and approval queue", () => {
  it("drafts a reminder from aggregates and sends nothing", async () => {
    const { executor, auditEvents } = makeHarness();
    const draft = await executor.draftReminder({ userId: 1, tone: "gentle" });
    expect(draft.sent).toBe(false);
    expect(draft.draftText).toContain("7 open fee invoices");
    expect(draft.draftText).toContain("NGN 500,000");
    const auditJson = JSON.stringify(auditEvents);
    expect(auditJson).not.toContain(draft.draftText);
    expect(auditJson).toContain("agent_executor_draft_created");
  });

  it("queues approval actions instead of executing them", async () => {
    const { executor, auditEvents } = makeHarness();
    const { item, created } = await executor.requestApproval({
      userId: 1,
      actionType: "send_message",
      params: sendParams,
      idempotencyKey: "queue-send-1",
    });
    expect(created).toBe(true);
    expect(item.status).toBe("pending");
    expect(item.executed).toBe(false);
    expect(item.effectHash).toBe(
      effectHash(normaliseEffect({ actionType: "send_message", params: sendParams }))
    );
    expect(JSON.stringify(auditEvents)).not.toContain(sendParams.draftText);
  });

  it("returns the same item for a duplicate idempotency reference", async () => {
    const { executor, rows } = makeHarness();
    const first = await executor.requestApproval({
      userId: 1,
      actionType: "export_data",
      params: { exportType: "fees", format: "csv" },
      idempotencyKey: "export-fees-1",
    });
    const second = await executor.requestApproval({
      userId: 1,
      actionType: "export_data",
      params: { format: "csv", exportType: "fees" },
      idempotencyKey: "export-fees-1",
    });
    expect(second.created).toBe(false);
    expect(second.item.id).toBe(first.item.id);
    expect(rows).toHaveLength(1);
    await expect(
      executor.requestApproval({
        userId: 1,
        actionType: "export_data",
        params: { exportType: "students", format: "csv" },
        idempotencyKey: "export-fees-1",
      })
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("approving records the decision and executes no send, money, delete, export or update", async () => {
    const { executor, auditEvents } = makeHarness();
    const { item } = await executor.requestApproval({
      userId: 1,
      actionType: "record_payment",
      params: { amountNgn: 50_000, method: "bank_transfer" },
      idempotencyKey: "payment-queue-1",
    });
    const decided = await executor.decide({
      userId: 1,
      approvalId: item.id,
      decision: "approve",
      expectedEffectHash: item.effectHash,
    });
    expect(decided.item.status).toBe("approved_not_executed");
    expect(decided.item.executed).toBe(false);
    const approvedAudit = auditEvents.find(
      event => event.eventType === "agent_executor_approval_approved"
    );
    expect(approvedAudit?.metadata).toMatchObject({
      sent: false,
      moneyMoved: false,
      deleted: false,
      exported: false,
      recordUpdated: false,
    });
  });

  it("rejects a decision when the effect fingerprint was tampered with", async () => {
    const { executor, rows } = makeHarness();
    const { item } = await executor.requestApproval({
      userId: 1,
      actionType: "delete_record",
      params: { recordType: "student", recordId: 42 },
      idempotencyKey: "delete-queue-1",
    });
    const stored = rows[0].input as {
      effect: { params: Record<string, unknown> };
    };
    stored.effect.params.recordId = 43;
    await expect(
      executor.decide({
        userId: 1,
        approvalId: item.id,
        decision: "approve",
        expectedEffectHash: item.effectHash,
      })
    ).rejects.toMatchObject({ code: "CONFLICT" });
    expect(rows[0].status).toBe("blocked");
    expect(rows[0].failureCode).toBe("effect_hash_mismatch");
  });

  it("expires pending items and refuses late decisions", async () => {
    const harness = makeHarness();
    const { item } = await harness.executor.requestApproval({
      userId: 1,
      actionType: "update_record",
      params: {
        recordType: "invoice",
        recordId: 7,
        field: "status",
        newValue: "paid",
      },
      idempotencyKey: "update-queue-1",
      ttlHours: 1,
    });
    harness.setNow(new Date("2026-12-31T12:00:01.000Z"));
    await expect(
      harness.executor.decide({
        userId: 1,
        approvalId: item.id,
        decision: "approve",
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    const overview = await harness.executor.overview({ userId: 1 });
    expect(overview.approvals[0].status).toBe("expired");
    expect(overview.approvals[0].executed).toBe(false);
  });

  it("refuses actions and fields outside the allowlist", async () => {
    const { executor } = makeHarness();
    await expect(
      executor.requestApproval({
        userId: 1,
        actionType: "run_anything",
        params: {},
        idempotencyKey: "unknown-action-1",
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      executor.requestApproval({
        userId: 1,
        actionType: "send_message",
        params: { ...sendParams, phoneNumbers: "08030000000" },
        idempotencyKey: "extra-field-1",
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("canonical effect hashing ignores key order", () => {
    expect(canonicalJson({ b: 1, a: { d: 2, c: 3 } })).toBe(
      canonicalJson({ a: { c: 3, d: 2 }, b: 1 })
    );
  });
});

describe("agent executor presentation", () => {
  const home = readFileSync(
    new URL("../client/src/pages/Home.tsx", import.meta.url),
    "utf8"
  );
  const panel = readFileSync(
    new URL("../client/src/components/AgentExecutor.tsx", import.meta.url),
    "utf8"
  );
  const catalog = readFileSync(
    new URL("../client/src/lib/featureCatalog.ts", import.meta.url),
    "utf8"
  );

  it("is visible to the owner in navigation and the feature hub", () => {
    expect(home).toContain(
      '{ id: "agent-executor", label: "Agent Executor", icon: ShieldCheck, roles: ["owner"] }'
    );
    expect(home).toContain('<AgentExecutor schoolId={schoolId} />');
    expect(catalog).toContain('id: "agent-executor"');
  });

  it("states the honest limits in the panel", () => {
    expect(panel).toContain("The agent reads and drafts. You decide the rest.");
    expect(panel).toContain("Draft only, not sent");
    expect(panel).toContain("Approve only");
    expect(panel).toContain("Queue for my decision, execute nothing");
    expect(panel).toContain("Honest limits of this slice");
    expect(panel).toContain("Audit trail");
  });

  it("uses no em or en dashes in new executor copy", () => {
    const core = readFileSync(
      new URL("../shared/agentExecutorCore.ts", import.meta.url),
      "utf8"
    );
    const service = readFileSync(
      new URL("./agentExecutor.ts", import.meta.url),
      "utf8"
    );
    for (const source of [panel, core, service]) {
      expect(source).not.toContain("\u2014");
      expect(source).not.toContain("\u2013");
    }
  });
});
