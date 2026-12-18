import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { logout } from "@/app/login/actions";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";
import { Skeleton } from "@/components/skeleton";
import { requireUser } from "@/lib/session";
import type { Role, User } from "@/lib/users";

const iconButtonClasses =
  "relative flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

/** Without a sidebar, the logo moves into the top bar, which then shows on phones too. */
type AppShellProps = { role: Role; sidebar?: ReactNode; children: ReactNode };

/** Optional sidebar on the left, sticky top bar, and the page filling the rest of the screen. */
export function AppShell({ role, sidebar, children }: AppShellProps) {
  return (
    <div className="flex flex-1 flex-col text-neutral-950 lg:h-dvh lg:flex-none lg:flex-row">
      {sidebar && <Suspense fallback={<SidebarSkeleton />}>{sidebar}</Suspense>}
      {/* "relative" keeps screen-reader-only text inside this scroll area. */}
      <div className="relative flex min-w-0 flex-1 flex-col lg:scroll-pt-18 lg:scrollbar-none lg:overflow-y-auto">
        <Suspense fallback={<TopBarSkeleton hasLogo={!sidebar} />}>
          <TopBar role={role} hasLogo={!sidebar} />
        </Suspense>
        <main className="px-3 py-3 sm:px-4">{children}</main>
      </div>
    </div>
  );
}

/** The frame of a sidebar. On phones it is a slim bar whose menu button opens `children`. */
export function AppSidebar({ user, children }: { user: User; children: ReactNode }) {
  return (
    <aside className="sticky top-0 z-20 flex shrink-0 flex-col border-b border-neutral-200 bg-white px-3 py-2 lg:relative lg:w-60 lg:scrollbar-none lg:overflow-y-auto lg:border-r lg:border-b-0 lg:p-3">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/${user.role}`}
          className="rounded-sm px-1 focus-visible:outline-2 focus-visible:outline-black"
        >
          <Logo className="h-7 lg:h-8" />
        </Link>
        <MobileMenu
          name={user.name}
          role={user.role}
          signOut={
            <form action={logout}>
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <Icon name="signOut" className="size-4" />
                Sign out
              </button>
            </form>
          }
        >
          {children}
        </MobileMenu>
      </div>
      <div className="hidden lg:block">{children}</div>
    </aside>
  );
}

function topBarClasses(hasLogo: boolean) {
  return `sticky top-0 z-10 h-12 shrink-0 items-center justify-between gap-4 border-b border-neutral-200 bg-white px-3 sm:h-14 sm:px-4 ${
    hasLogo ? "flex" : "hidden lg:flex"
  }`;
}

async function TopBar({ role, hasLogo }: { role: Role; hasLogo: boolean }) {
  const user = await requireUser(role);

  return (
    <header className={topBarClasses(hasLogo)}>
      <div className="flex items-center gap-4">
        {hasLogo && (
          <Link
            href={`/${user.role}`}
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-black"
          >
            <Logo className="h-6 sm:h-7 lg:h-8" />
          </Link>
        )}
        <p
          className={`text-lg font-medium tracking-tight ${
            hasLogo ? "hidden border-l border-neutral-200 pl-4 sm:block" : ""
          }`}
        >
          Welcome back, {user.name.split(" ")[0]}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <form action={logout}>
          <button type="submit" aria-label="Sign out" title="Sign out" className={iconButtonClasses}>
            <Icon name="signOut" className="size-4.5" />
          </button>
        </form>
        <div className="ml-2 flex items-center gap-3">
          <Avatar name={user.name} size="square" />
          <div className="hidden text-sm/tight sm:block">
            <p className="font-medium">{user.name}</p>
            <p className="text-neutral-600 capitalize">{user.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

function SidebarSkeleton() {
  return (
    <div className="shrink-0 border-b border-neutral-200 px-3 py-2 lg:w-60 lg:border-r lg:border-b-0 lg:p-3">
      <div className="flex items-center justify-between">
        <Logo className="mx-1 h-7 lg:h-8" />
        <Skeleton className="size-9 lg:hidden" />
      </div>
      <div className="mt-2 hidden flex-col gap-2 lg:flex">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
      <div className="mt-5 hidden space-y-3 lg:block">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="flex items-center gap-2.5 px-2.5">
            <Skeleton className="size-6" />
            <Skeleton className="h-3 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

function TopBarSkeleton({ hasLogo }: { hasLogo: boolean }) {
  return (
    <div className={topBarClasses(hasLogo)}>
      {hasLogo ? <Logo className="h-7 lg:h-8" /> : <Skeleton className="h-5 w-44" />}
      <div className="flex items-center gap-2">
        <Skeleton className="size-9" />
        <Skeleton className="ml-2 size-9 sm:w-48" />
      </div>
    </div>
  );
}
