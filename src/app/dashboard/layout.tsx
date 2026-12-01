import { logout } from "../login/actions";

/**
 * A thin bar above every dashboard page with the sign-out button.
 * It doesn't read the session itself: the pages and actions check it
 * (see requireOwner), because layouts don't re-run on every navigation.
 */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-2 sm:px-6">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Owner dashboard</span>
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
      {children}
    </>
  );
}
