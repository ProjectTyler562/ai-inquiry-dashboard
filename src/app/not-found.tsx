import Link from "next/link";

/** Shown for any address that doesn't exist (and for inquiries that were deleted). */
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-24 text-center">
      <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">404</p>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        We couldn&apos;t find that page
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        It may have been moved or deleted. Demo inquiries also disappear when the demo resets.
      </p>
      <div className="mt-2 flex justify-center gap-4 text-sm font-medium">
        <Link href="/" className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
          Go home
        </Link>
        <Link href="/dashboard" className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
          Open the dashboard
        </Link>
      </div>
    </main>
  );
}
