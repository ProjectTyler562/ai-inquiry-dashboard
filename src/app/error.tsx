"use client"; // Error boundaries must be Client Components

import Link from "next/link";

/**
 * Shown instead of a crashed page. The real error is in the server logs:
 * in production the browser only gets a short id (the "digest") to match it up.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Something went wrong
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Sorry about that. Please try again; if it keeps happening, come back in a few minutes.
      </p>
      {digest && <p className="text-xs text-zinc-500">Error reference: {digest}</p>}
      <div className="mt-2 flex justify-center gap-4 text-sm font-medium">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white shadow-sm hover:bg-indigo-500"
        >
          Try again
        </button>
        <Link href="/" className="px-4 py-2 text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
          Go home
        </Link>
      </div>
    </main>
  );
}
