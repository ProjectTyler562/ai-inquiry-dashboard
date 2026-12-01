import "server-only";

import { getDb } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { DashboardFilters } from "./filters";
import { INQUIRY_STATUSES, type InquiryStatus } from "./status";

/** Most inquiries the list shows at once (pagination can come later). */
const LIST_LIMIT = 100;

/**
 * Inquiries matching the filters, newest first.
 * Every query here takes `isDemo`: the owner sees only real inquiries and
 * demo visitors see only the made-up ones.
 */
export async function listInquiries({ q, status }: DashboardFilters, isDemo: boolean) {
  const where: Prisma.InquiryWhereInput = { isDemo };
  if (status) where.status = status;
  if (q) {
    // Case-insensitive "contains" across the fields an owner would search.
    where.OR = (["name", "email", "subject", "message"] as const).map((field) => ({
      [field]: { contains: q, mode: "insensitive" },
    }));
  }

  return getDb().inquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: LIST_LIMIT,
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      message: true,
      status: true,
      createdAt: true,
      analysis: { select: { summary: true, category: true, priority: true } },
    },
  });
}

export type InquiryListItem = Awaited<ReturnType<typeof listInquiries>>[number];

/** How many inquiries have each status, e.g. { NEW: 4, IN_PROGRESS: 2, ... }. */
export async function countInquiriesByStatus(
  isDemo: boolean,
): Promise<Record<InquiryStatus, number>> {
  const groups = await getDb().inquiry.groupBy({
    by: ["status"],
    where: { isDemo },
    _count: { _all: true },
  });

  const counts = Object.fromEntries(INQUIRY_STATUSES.map((s) => [s, 0])) as Record<
    InquiryStatus,
    number
  >;
  for (const group of groups) counts[group.status] = group._count._all;
  return counts;
}

/** One inquiry with everything the detail page needs, or null if not found. */
export async function getInquiry(id: string, isDemo: boolean) {
  return getDb().inquiry.findFirst({
    where: { id, isDemo },
    include: {
      analysis: true,
      // Only the newest draft is shown; older ones stay in the database as history.
      drafts: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
}
