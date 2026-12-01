import "server-only";

import { getDb } from "@/lib/db";
import { log } from "@/lib/log";

/**
 * Daily limits on Claude API calls, so a busy demo or a flood of spam can't
 * run up the API bill. The owner and the demo have separate allowances, so
 * demo visitors can never use up the owner's.
 * Both can be changed with environment variables.
 */
export function dailyAiLimit(isDemo: boolean): number {
  const fromEnv = Number(isDemo ? process.env.AI_DEMO_DAILY_LIMIT : process.env.AI_DAILY_LIMIT);
  if (Number.isInteger(fromEnv) && fromEnv >= 0) return fromEnv;
  return isDemo ? 25 : 200;
}

export type AiCallKind = "analysis" | "reply";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Records an AI call if today's allowance has room, and returns whether it did.
 * "Today" means the last 24 hours. The call is recorded before Claude is asked,
 * so failed calls count too (they can still cost money).
 *
 * Two requests at the exact same moment could both squeeze in at the limit;
 * for a cost guard that's fine, and it keeps this a simple count.
 */
export async function reserveAiCall(kind: AiCallKind, isDemo: boolean): Promise<boolean> {
  const db = getDb();
  const limit = dailyAiLimit(isDemo);
  const used = await db.aiCall.count({
    where: { isDemo, createdAt: { gte: new Date(Date.now() - DAY_MS) } },
  });

  if (used >= limit) {
    log("warn", "ai.limit_reached", { kind, isDemo, limit });
    return false;
  }

  await db.aiCall.create({ data: { kind, isDemo } });
  return true;
}

/** The message shown when the allowance is used up. */
export function aiLimitMessage(isDemo: boolean): string {
  return isDemo
    ? "The demo has used today's AI allowance. Please try again tomorrow — everything else still works."
    : "Today's AI limit has been reached. It resets over the next 24 hours (change it with AI_DAILY_LIMIT).";
}
