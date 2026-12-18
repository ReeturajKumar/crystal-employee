import { Suspense } from "react";
import { logout } from "@/app/login/actions";
import { Sidebar } from "@/app/manager/sidebar";
import { SidebarSkeleton, TopBarSkeleton } from "@/app/manager/skeletons";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { requireUser } from "@/lib/session";

const iconButtonClasses =
  "relative flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

export default function ManagerLayout({ children }: LayoutProps<"/manager">) {
  return (
    <div className="flex flex-1 flex-col text-neutral-950 lg:h-dvh lg:flex-none lg:flex-row">
      <Suspense fallback={<SidebarSkeleton />}>
        <Sidebar />
      </Suspense>
      {/* "relative" keeps screen-reader-only text inside this scroll area. */}
      <div className="relative flex min-w-0 flex-1 flex-col lg:scroll-pt-18 lg:scrollbar-none lg:overflow-y-auto">
        <Suspense fallback={<TopBarSkeleton />}>
          <TopBar />
        </Suspense>
        <main className="px-4 py-3">{children}</main>
      </div>
    </div>
  );
}

async function TopBar() {
  const user = await requireUser("manager");

  return (
    <header className="sticky top-0 z-10 hidden h-14 shrink-0 lg:flex items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4">
      <p className="text-lg font-medium tracking-tight">
        Welcome back, {user.name.split(" ")[0]}
      </p>
      <div className="flex items-center gap-2">
        <form action={logout}>
          <button type="submit" aria-label="Sign out" title="Sign out" className={iconButtonClasses}>
            <Icon name="signOut" className="size-4.5" />
          </button>
        </form>
        <div className="ml-2 hidden items-center gap-3 sm:flex">
          <Avatar name={user.name} size="square" />
          <div className="text-sm/tight">
            <p className="font-medium">{user.name}</p>
            <p className="text-neutral-600 capitalize">{user.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
