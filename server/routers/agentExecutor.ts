import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { agentExecutor } from "../agentExecutor";

/**
 * Owner only agent executor. Procedures stay on publicProcedure so the
 * service can return one clear owner only refusal for signed out, staff and
 * cross school callers alike. Tenant, actor and role are derived from the
 * session memberships inside the service. The optional schoolId only picks
 * between schools the caller already owns.
 */
const schoolChoice = z
  .object({ schoolId: z.number().int().positive().optional() })
  .optional();

export const agentExecutorRouter = router({
  overview: publicProcedure.input(schoolChoice).query(({ ctx, input }) =>
    agentExecutor.overview({
      userId: ctx.user?.id ?? null,
      schoolId: input?.schoolId,
    })
  ),

  draftReminder: publicProcedure
    .input(
      z.object({
        schoolId: z.number().int().positive().optional(),
        tone: z.enum(["gentle", "firm"]).optional(),
      })
    )
    .mutation(({ ctx, input }) =>
      agentExecutor.draftReminder({
        userId: ctx.user?.id ?? null,
        schoolId: input.schoolId,
        tone: input.tone,
      })
    ),

  requestApproval: publicProcedure
    .input(
      z.object({
        schoolId: z.number().int().positive().optional(),
        actionType: z.string().min(1).max(40),
        params: z.record(
          z.string().max(40),
          z.union([z.string().max(600), z.number(), z.boolean()])
        ),
        idempotencyKey: z.string().min(8).max(80),
        ttlHours: z.number().int().min(1).max(168).optional(),
      })
    )
    .mutation(({ ctx, input }) =>
      agentExecutor.requestApproval({
        userId: ctx.user?.id ?? null,
        schoolId: input.schoolId,
        actionType: input.actionType,
        params: input.params,
        idempotencyKey: input.idempotencyKey,
        ttlHours: input.ttlHours,
      })
    ),

  decide: publicProcedure
    .input(
      z.object({
        schoolId: z.number().int().positive().optional(),
        approvalId: z.number().int().positive(),
        decision: z.enum(["approve", "reject"]),
        expectedEffectHash: z
          .string()
          .regex(/^[a-f0-9]{64}$/)
          .optional(),
      })
    )
    .mutation(({ ctx, input }) =>
      agentExecutor.decide({
        userId: ctx.user?.id ?? null,
        schoolId: input.schoolId,
        approvalId: input.approvalId,
        decision: input.decision,
        expectedEffectHash: input.expectedEffectHash,
      })
    ),
});
