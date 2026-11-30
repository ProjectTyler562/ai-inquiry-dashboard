import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <p className="text-sm font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        Work in progress
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        AI Inquiry Dashboard
      </h1>
      <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        Helps small businesses collect customer inquiries, organise them in one
        dashboard, and use AI to summarise, categorise, prioritise and draft
        replies — with a human always reviewing before anything is sent.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href="/contact"
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-indigo-500"
        >
          Send an inquiry
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg px-5 py-2.5 font-medium text-zinc-900 ring-1 ring-zinc-300 transition hover:bg-zinc-100 dark:text-zinc-50 dark:ring-zinc-700 dark:hover:bg-zinc-800"
        >
          Open the owner dashboard
        </Link>
      </div>
    </main>
  );
}
