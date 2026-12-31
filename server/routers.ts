import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import * as db from "./db";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { nsosRouter } from "./routers/nsos";
import { agentExecutorRouter } from "./routers/agentExecutor";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => {
      if (!opts.ctx.user) return null;
      const { sessionId: _sessionId, ...user } = opts.ctx.user;
      return user;
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      if (ctx.user?.sessionId) await db.revokeUserSession({ userId: ctx.user.id, sessionId: ctx.user.sessionId, reason: "Signed out" });
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    sessions: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        const sessions = await db.listActiveUserSessions(ctx.user.id);
        return sessions.map(session => ({ ...session, current: session.id === ctx.user.sessionId }));
      }),
      history: protectedProcedure.input(z.object({ limit: z.number().int().min(1).max(50).optional() }).optional()).query(async ({ ctx, input }) => {
        return db.listUserSecurityActivity(ctx.user.id, input?.limit ?? 20);
      }),
      recordLocation: protectedProcedure.input(z.object({ timeZone: z.string().min(1).max(80) })).mutation(async ({ ctx, input }) => {
        if (!ctx.user.sessionId) throw new Error("This session cannot be updated from the dashboard.");
        const updated = await db.updateUserSessionLocation({ userId: ctx.user.id, sessionId: ctx.user.sessionId, timeZone: input.timeZone });
        return { success: updated } as const;
      }),
      revoke: protectedProcedure.input(z.object({ sessionId: z.string().min(1).max(64) })).mutation(async ({ ctx, input }) => {
        if (!ctx.user.sessionId) throw new Error("This session cannot be managed from the dashboard.");
        if (input.sessionId === ctx.user.sessionId) throw new Error("Use Sign out to end this current session.");
        const revoked = await db.revokeUserSession({ userId: ctx.user.id, sessionId: input.sessionId, reason: "Revoked by account owner" });
        if (!revoked) throw new Error("That session is no longer active.");
        return { success: true } as const;
      }),
      revokeOthers: protectedProcedure.mutation(async ({ ctx }) => {
        if (!ctx.user.sessionId) throw new Error("This session cannot be managed from the dashboard.");
        const revokedCount = await db.revokeOtherUserSessions({ userId: ctx.user.id, currentSessionId: ctx.user.sessionId, reason: "Signed out from other devices" });
        return { success: true, revokedCount } as const;
      }),
    }),
  }),
  nsos: nsosRouter,
  agentExecutor: agentExecutorRouter,
});

export type AppRouter = typeof appRouter;
