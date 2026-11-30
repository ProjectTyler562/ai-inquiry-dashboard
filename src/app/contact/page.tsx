import type { Metadata } from "next";
import Link from "next/link";
import { InquiryForm } from "./inquiry-form";

export const metadata: Metadata = {
  title: "Contact us · AI Inquiry Dashboard",
  description: "Send a question to the business. We read every message.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-6 py-16">
      <div className="flex flex-col gap-3">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200">
          ← Back to home
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Contact us
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Have a question, an issue or some feedback? Send it here and we&apos;ll get back to you
          by email.
        </p>
      </div>
      <InquiryForm />
    </main>
  );
}
