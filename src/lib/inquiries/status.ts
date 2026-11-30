import { z } from "zod";
import { InquiryStatus } from "@/generated/prisma/enums";

/** All statuses, in the order an inquiry moves through them. */
export const INQUIRY_STATUSES = [
  InquiryStatus.NEW,
  InquiryStatus.IN_PROGRESS,
  InquiryStatus.COMPLETED,
] as const;

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "New",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
};

/** Accepts only a real status value, e.g. "IN_PROGRESS". */
export const statusSchema = z.enum(INQUIRY_STATUSES);

export type { InquiryStatus };
