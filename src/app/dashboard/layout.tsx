import { Suspense } from "react";
import { logout } from "../login/actions";
import { dailyAiLimit } from "@/lib/ai/usage";
import { getViewer } from "@/lib/auth/session";

/**
 * A thin bar above every dashboard page with the sign-out button, plus a
 * banner for demo visitors. It doesn't protect anything itself: the pages and
 * actions check the session (see requireViewer), because layouts don't re-run
 * on every navigation.
 */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-2 sm:px-6">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Inquiry dashboard
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
      {/* Reading the session cookie is request-time work, so it streams in. */}
      <Suspense fallback={null}>
        <DemoBanner />
      </Suspense>
      {children}
    </>
  );
}

async function DemoBanner() {
  const viewer = await getViewer();
  if (!viewer?.isDemo) return null;

  return (
    <div className="border-b border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10">
      <p className="mx-auto w-full max-w-4xl px-4 py-2.5 text-sm text-amber-900 sm:px-6 dark:text-amber-200">
        <strong className="font-semibold">Demo mode.</strong> These inquiries are made up, so click
        around freely: the sample data resets every hour. AI features work, with a limit of{" "}
        {dailyAiLimit(true)} AI requests a day for all demo visitors.
      </p>
    </div>
  );
}
