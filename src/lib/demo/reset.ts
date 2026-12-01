import type { PrismaClient } from "../../generated/prisma/client";
import { SAMPLE_ANALYSIS_MODEL, SAMPLE_INQUIRIES } from "./sample-inquiries";

/** Demo data older than this is replaced when the next demo visitor arrives. */
export const DEMO_RESET_AFTER_MS = 60 * 60 * 1000; // one hour

/**
 * Deletes every demo inquiry (their analyses and drafts go too, via the
 * database's cascade) and adds the sample inquiries again, fresh.
 * Real inquiries are never touched: everything here filters on isDemo.
 *
 * Takes the database client as an argument (instead of importing the app's)
 * so the seed script can use it outside Next.js.
 */
export async function resetDemoData(db: PrismaClient, now = new Date()): Promise<void> {
  await db.$transaction(async (tx) => {
    await tx.inquiry.deleteMany({ where: { isDemo: true } });

    for (const { hoursAgo, analysis, ...inquiry } of SAMPLE_INQUIRIES) {
      const createdAt = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
      await tx.inquiry.create({
        data: {
          ...inquiry,
          isDemo: true,
          createdAt,
          updatedAt: createdAt,
          analysis: analysis && {
            create: { ...analysis, model: SAMPLE_ANALYSIS_MODEL, createdAt },
          },
        },
      });
    }

    await tx.demoState.upsert({
      where: { id: 1 },
      create: { id: 1, lastResetAt: now },
      update: { lastResetAt: now },
    });
  }, { timeout: 15_000 }); // a few round trips to the database, so allow more than the 5s default
}

/**
 * Resets the demo if it hasn't been reset in the last hour (or ever), so every
 * new visitor starts from a tidy inbox without one visitor's clicks wiping
 * out another's a minute later. Returns whether it reset.
 */
export async function resetDemoDataIfStale(db: PrismaClient, now = new Date()): Promise<boolean> {
  const state = await db.demoState.findUnique({ where: { id: 1 } });
  if (state && now.getTime() - state.lastResetAt.getTime() < DEMO_RESET_AFTER_MS) return false;
  await resetDemoData(db, now);
  return true;
}
