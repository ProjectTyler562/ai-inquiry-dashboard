import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { startDemo } from "./actions";
import { LoginForm } from "./login-form";
import { safeRedirectPath } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Owner sign in · AI Inquiry Dashboard",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-8 px-6 py-16">
      <div className="flex flex-col gap-3">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200">
          ← Back to home
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Owner sign in
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          The inquiry dashboard is only for the business owner.
        </p>
      </div>
      {/* The "from" value comes from the URL, so it streams in after the static heading. */}
      <Suspense fallback={<div className="h-44" />}>
        <LoginFormWithRedirect searchParams={searchParams} />
      </Suspense>
      <form
        action={startDemo}
        className="flex flex-col gap-2 border-t border-zinc-200 pt-6 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
      >
        <p>Not the owner? Look around a demo with made-up inquiries instead.</p>
        <button
          type="submit"
          className="self-start rounded-lg px-4 py-2 font-medium text-zinc-900 ring-1 ring-zinc-300 transition hover:bg-zinc-100 dark:text-zinc-50 dark:ring-zinc-700 dark:hover:bg-zinc-800"
        >
          Try the demo
        </button>
      </form>
    </main>
  );
}

async function LoginFormWithRedirect({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { from } = await searchParams;
  return <LoginForm from={safeRedirectPath(from)} />;
}
