import { InquiryCategory, Priority } from "@/generated/prisma/enums";

/** Priorities from least to most pressing. */
export const PRIORITIES = [Priority.LOW, Priority.MEDIUM, Priority.HIGH, Priority.URGENT] as const;

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const CATEGORIES = [
  InquiryCategory.GENERAL,
  InquiryCategory.SALES,
  InquiryCategory.SUPPORT,
  InquiryCategory.BILLING,
  InquiryCategory.COMPLAINT,
  InquiryCategory.FEEDBACK,
  InquiryCategory.OTHER,
] as const;

export const CATEGORY_LABELS: Record<InquiryCategory, string> = {
  GENERAL: "General",
  SALES: "Sales",
  SUPPORT: "Support",
  BILLING: "Billing",
  COMPLAINT: "Complaint",
  FEEDBACK: "Feedback",
  OTHER: "Other",
};

export type { InquiryCategory, Priority };
