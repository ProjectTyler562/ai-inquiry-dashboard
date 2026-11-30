import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StatusBadge } from "../status-badge";
import { StatusPicker } from "./status-picker";
import { formatDateTime } from "@/lib/format";
import { getInquiry } from "@/lib/inquiries/queries";

export const metadata: Metadata = {
  title: "Inquiry · AI Inquiry Dashboard",
};

/** One inquiry in full, where the owner can change its status. */
export default function InquiryPage({ params }: PageProps<"/dashboard/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/dashboard"
        className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
      >
        ← All inquiries
      </Link>

      <Suspense fallback={<DetailSkeleton />}>
        <InquiryDetail params={params} />
      </Suspense>
    </main>
  );
}

async function InquiryDetail({ params }: Pick<PageProps<"/dashboard/[id]">, "params">) {
  const { id } = await params;
  const inquiry = await getInquiry(id);
  if (!inquiry) notFound();

  return (
    <article className="mt-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {inquiry.subject}
        </h1>
        <StatusBadge status={inquiry.status} />
      </header>

      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-zinc-500 dark:text-zinc-400">From</dt>
        <dd className="text-zinc-900 dark:text-zinc-100">
          {inquiry.name} ·{" "}
          <a
            href={`mailto:${inquiry.email}`}
            className="text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {inquiry.email}
          </a>
        </dd>
        <dt className="text-zinc-500 dark:text-zinc-400">Received</dt>
        <dd className="text-zinc-900 dark:text-zinc-100">{formatDateTime(inquiry.createdAt)}</dd>
        <dt className="text-zinc-500 dark:text-zinc-400">Last updated</dt>
        <dd className="text-zinc-900 dark:text-zinc-100">{formatDateTime(inquiry.updatedAt)}</dd>
      </dl>

      <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="sr-only">Message</h2>
        {/* whitespace-pre-wrap keeps the customer's line breaks. */}
        <p className="whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">{inquiry.message}</p>
      </section>

      <section className="mt-6">
        {/* key resets the form state whenever the saved status changes. */}
        <StatusPicker key={inquiry.status} inquiryId={inquiry.id} current={inquiry.status} />
      </section>

      <section className="mt-6 rounded-xl border border-dashed border-zinc-300 p-5 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        <h2 className="font-medium text-zinc-700 dark:text-zinc-300">AI summary &amp; suggested reply</h2>
        <p className="mt-1">Coming in the next phase.</p>
      </section>
    </article>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading inquiry" className="mt-6 animate-pulse">
      <div className="h-8 w-2/3 rounded bg-zinc-100 dark:bg-zinc-800" />
      <div className="mt-4 h-16 w-1/2 rounded bg-zinc-100 dark:bg-zinc-800" />
      <div className="mt-6 h-40 rounded-xl bg-zinc-100 dark:bg-zinc-800" />
    </div>
  );
}
