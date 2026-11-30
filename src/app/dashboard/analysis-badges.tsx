import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  type InquiryCategory,
  type Priority,
} from "@/lib/inquiries/analysis-labels";

const BASE = "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset";

const PRIORITY_STYLES: Record<Priority, string> = {
  LOW: "bg-zinc-50 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-400/30",
  MEDIUM: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/30",
  HIGH: "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30",
  URGENT: "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/30",
};

/** How soon to reply, as judged by the AI. */
export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`${BASE} ${PRIORITY_STYLES[priority]}`}>
      {PRIORITY_LABELS[priority]} priority
    </span>
  );
}

/** What the inquiry is about, as judged by the AI. */
export function CategoryBadge({ category }: { category: InquiryCategory }) {
  return (
    <span
      className={`${BASE} bg-white text-zinc-700 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700`}
    >
      {CATEGORY_LABELS[category]}
    </span>
  );
}
