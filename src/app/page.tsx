import Link from "next/link";
import { startDemo } from "./login/actions";

const FEATURES = [
  {
    title: "One inbox",
    text: "Messages from the contact form land in a dashboard with search, status filters and a detail view.",
  },
  {
    title: "AI triage",
    text: "Claude summarises each inquiry and suggests a category and priority, so urgent ones stand out.",
  },
  {
    title: "Drafted replies",
    text: "Claude drafts a reply from the business's real details. The owner edits it, and nothing is sent automatically.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-6 py-20">
      <div className="flex flex-col gap-6">
        <p className="text-sm font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Next.js · PostgreSQL · Claude API
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
          AI Inquiry Dashboard
        </h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Helps small businesses collect customer inquiries, organise them in one dashboard, and
          use AI to summarise, categorise, prioritise and draft replies, with a human always
          reviewing before anything is sent.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          {/* A form, so the button works as a server action (it signs you in to the demo). */}
          <form action={startDemo}>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-indigo-500"
            >
              Try the demo dashboard
            </button>
          </form>
          <Link
            href="/contact"
            className="rounded-lg px-5 py-2.5 font-medium text-zinc-900 ring-1 ring-zinc-300 transition hover:bg-zinc-100 dark:text-zinc-50 dark:ring-zinc-700 dark:hover:bg-zinc-800"
          >
            Send an inquiry
          </Link>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          The demo uses made-up inquiries, needs no sign-up and resets every hour.{" "}
          <Link href="/login" className="font-medium text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300">
            Owner sign in
          </Link>
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <li
            key={feature.title}
            className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <h2 className="font-medium text-zinc-900 dark:text-zinc-50">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{feature.text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
