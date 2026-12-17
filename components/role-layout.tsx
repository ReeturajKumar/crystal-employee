import { Suspense, type ReactNode } from "react";
import { AppHeader } from "@/components/app-header";
import { Logo } from "@/components/logo";
import { Skeleton } from "@/components/skeleton";
import { requireUser } from "@/lib/session";
import type { Role } from "@/lib/users";

export function RoleLayout({ role, children }: { role: Role; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-neutral-50 text-neutral-950">
      <Suspense fallback={<HeaderSkeleton />}>
        <RoleHeader role={role} />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}

/** Same size as `AppHeader`, so nothing moves when it loads. */
function HeaderSkeleton() {
  return (
    <div className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Logo className="h-10" />
        <Skeleton className="h-9 w-48" />
      </div>
    </div>
  );
}

async function RoleHeader({ role }: { role: Role }) {
  return <AppHeader user={await requireUser(role)} />;
}
