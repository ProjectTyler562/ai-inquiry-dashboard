import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryBadge, PriorityBadge } from "./analysis-badges";
import { StatusBadge } from "./status-badge";
import { requireViewer } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/format";
import { dashboardHref, parseDashboardFilters, type DashboardFilters } from "@/lib/inquiries/filters";
import { countInquiriesByStatus, listInquiries } from "@/lib/inquiries/queries";
import { INQUIRY_STATUSES, STATUS_LABELS, type InquiryStatus } from "@/lib/inquiries/status";

export const metadata: Metadata = {
  title: "Inquiries · AI Inquiry Dashboard",
};

/**
 * The owner's inquiry list.
 * The heading is static, so Next.js can send it instantly. Everything that
 * depends on the URL (search, filter) or the database streams in inside
 * <Suspense>, showing the skeleton until it's ready.
 */
export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Inquiries
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Every message customers send through your contact form.
          </p>
        </div>
        <Link
          href="/contact"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          View contact form →
        </Link>
      </header>

      <Suspense fallback={<ResultsSkeleton />}>
        <DashboardResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function DashboardResults({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const { isDemo } = await requireViewer();
  const filters = parseDashboardFilters(await searchParams);
  // Run both database queries at the same time instead of one after another.
  const [inquiries, counts] = await Promise.all([
    listInquiries(filters, isDemo),
    countInquiriesByStatus(isDemo),
  ]);
  const total = INQUIRY_STATUSES.reduce((sum, status) => sum + counts[status], 0);

  return (
    <>
      <SearchForm filters={filters} />
      <StatusTabs filters={filters} counts={counts} total={total} />

      {inquiries.length === 0 ? (
        <EmptyState hasAnyInquiries={total > 0} />
      ) : (
        <ul className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {inquiries.map((inquiry) => (
            <li key={inquiry.id}>
              <Link
                href={`/dashboard/${inquiry.id}`}
                className="block px-4 py-4 transition-colors hover:bg-zinc-50 focus-visible:bg-zinc-50 focus-visible:outline-none sm:px-5 dark:hover:bg-zinc-800/60 dark:focus-visible:bg-zinc-800/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="truncate font-medium text-zinc-900 dark:text-zinc-50">
                    {inquiry.subject}
                  </p>
                  <StatusBadge status={inquiry.status} />
                </div>
                <p className="mt-1 truncate text-sm text-zinc-600 dark:text-zinc-400">
                  {inquiry.name} · {inquiry.email}
                </p>
                {/* Show the AI summary when there is one, else the start of the message. */}
                <p className="mt-1 line-clamp-1 text-sm text-zinc-500 dark:text-zinc-500">
                  {inquiry.analysis?.summary ?? inquiry.message}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {inquiry.analysis && (
                    <>
                      <PriorityBadge priority={inquiry.analysis.priority} />
                      <CategoryBadge category={inquiry.analysis.category} />
                    </>
                  )}
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">
                    {formatDateTime(inquiry.createdAt)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function SearchForm({ filters }: { filters: DashboardFilters }) {
  return (
    // next/form updates the URL (/dashboard?q=...) without a full page reload.
    <Form action="/dashboard" className="mb-4 flex gap-2" role="search">
      {filters.status && <input type="hidden" name="status" value={filters.status} />}
      <label htmlFor="q" className="sr-only">
        Search inquiries
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={filters.q}
        maxLength={100}
        placeholder="Search by name, email, subject or message"
        className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      />
      <button
        type="submit"
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Search
      </button>
    </Form>
  );
}

function StatusTabs({
  filters,
  counts,
  total,
}: {
  filters: DashboardFilters;
  counts: Record<InquiryStatus, number>;
  total: number;
}) {
  const tabs: { status: InquiryStatus | null; label: string; count: number }[] = [
    { status: null, label: "All", count: total },
    ...INQUIRY_STATUSES.map((status) => ({
      status,
      label: STATUS_LABELS[status],
      count: counts[status],
    })),
  ];

  return (
    <nav aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const active = tab.status === filters.status;
        return (
          <Link
            key={tab.label}
            href={dashboardHref({ ...filters, status: tab.status })}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              active
                ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            }`}
          >
            {tab.label}
            <span className={active ? "opacity-70" : "text-zinc-500 dark:text-zinc-400"}>
              {tab.count}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function EmptyState({ hasAnyInquiries }: { hasAnyInquiries: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
      {hasAnyInquiries ? (
        <>
          <p className="font-medium text-zinc-900 dark:text-zinc-50">No inquiries match</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Try a different search or{" "}
            <Link href="/dashboard" className="font-medium text-indigo-600 dark:text-indigo-400">
              clear the filters
            </Link>
            .
          </p>
        </>
      ) : (
        <>
          <p className="font-medium text-zinc-900 dark:text-zinc-50">No inquiries yet</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            New messages from the contact form will show up here.
          </p>
        </>
      )}
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading inquiries" className="animate-pulse">
      <div className="mb-4 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
      <div className="mb-4 flex gap-2">
        {[64, 72, 96, 92].map((width) => (
          <div key={width} className="h-7 rounded-full bg-zinc-100 dark:bg-zinc-800" style={{ width }} />
        ))}
      </div>
      <div className="space-y-px overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="h-[104px] bg-zinc-50 dark:bg-zinc-900" />
        ))}
      </div>
    </div>
  );
}
