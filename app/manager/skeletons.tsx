import type { ReactNode } from "react";
import { DASHBOARD_CRUMB, EMPLOYEES_CRUMB } from "@/app/manager/crumbs";
import { Breadcrumb } from "@/components/breadcrumb";
import { Logo } from "@/components/logo";
import { Skeleton, SkeletonPage } from "@/components/skeleton";

function repeat(count: number, render: (index: number) => ReactNode) {
  return Array.from({ length: count }, (_, index) => render(index));
}

export function SidebarSkeleton() {
  return (
    <div className="shrink-0 border-b border-neutral-200 px-3 py-2 lg:w-60 lg:p-3 lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between">
        <Logo className="mx-1 h-8" />
        <Skeleton className="size-9 lg:hidden" />
      </div>
      <div className="mt-2 hidden flex-col gap-2 lg:flex">
        {repeat(2, (index) => (
          <Skeleton key={index} className="h-8 w-full" />
        ))}
      </div>
      <div className="mt-5 hidden space-y-3 lg:block">
        {repeat(7, (index) => (
          <div key={index} className="flex items-center gap-2.5 px-2.5">
            <Skeleton className="size-6" />
            <Skeleton className="h-3 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TopBarSkeleton() {
  return (
    <div className="sticky top-0 z-10 hidden h-14 shrink-0 items-center lg:flex justify-between border-b border-neutral-200 bg-white px-4">
      <Skeleton className="h-5 w-44" />
      <div className="flex items-center gap-2">
        <Skeleton className="size-9" />
        <Skeleton className="ml-2 hidden h-9 w-48 sm:block" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <SkeletonPage>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <HeadingSkeleton />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ChartCardSkeleton>
          <Skeleton className="h-28" />
        </ChartCardSkeleton>
        <ChartCardSkeleton>
          <div className="flex gap-1">
            <Skeleton className="h-12 flex-2" />
            <Skeleton className="h-12 flex-2" />
            <Skeleton className="h-12 flex-1" />
          </div>
          <div className="mt-3 space-y-2">
            {repeat(3, (index) => (
              <Skeleton key={index} className="h-3" />
            ))}
          </div>
        </ChartCardSkeleton>
        <ChartCardSkeleton>
          <Skeleton className="h-28" />
        </ChartCardSkeleton>
        <ChartCardSkeleton>
          <Skeleton className="h-28" />
        </ChartCardSkeleton>
      </div>

      <div className="mt-4">
        <HeadingSkeleton />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ChartCardSkeleton>
          <Skeleton className="h-24" />
        </ChartCardSkeleton>
        <ChartCardSkeleton>
          <div className="flex h-28 items-end gap-1.5">
            {["h-8", "h-12", "h-16", "h-28", "h-20", "h-12", "h-16", "h-24"].map(
              (height, index) => (
                <Skeleton key={index} className={`flex-1 ${height}`} />
              ),
            )}
          </div>
        </ChartCardSkeleton>
        <ChartCardSkeleton>
          <div className="space-y-4 pb-2">
            {repeat(3, (index) => (
              <Skeleton key={index} className="h-5" />
            ))}
          </div>
        </ChartCardSkeleton>
        <ChartCardSkeleton>
          <div className="grid grid-cols-5 gap-1">
            {repeat(20, (index) => (
              <Skeleton key={index} className="h-6" />
            ))}
          </div>
        </ChartCardSkeleton>
      </div>
    </SkeletonPage>
  );
}

function HeadingSkeleton() {
  return (
    <div className="space-y-2 py-1">
      <Skeleton className="h-5 w-56" />
      <Skeleton className="h-3 w-72" />
    </div>
  );
}

function ChartCardSkeleton({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col rounded-xl border border-neutral-200 p-3">
      <div className="flex flex-1 flex-col rounded-lg border border-neutral-200 p-2.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-2 h-6 w-12" />
        <Skeleton className="mt-2 h-3 w-20" />
        <div className="mt-auto pt-3">{children}</div>
      </div>
      <Skeleton className="mt-3 h-4 w-32" />
      <Skeleton className="mt-2 h-3 w-48" />
    </div>
  );
}

export function TeamSkeleton() {
  return (
    <SkeletonPage>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <HeadingSkeleton />
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Skeleton className="col-span-2 h-9 sm:w-60" />
          <Skeleton className="h-9 sm:w-28" />
          <Skeleton className="h-9 sm:w-40" />
          <Skeleton className="col-span-2 h-9 sm:flex-1 xl:w-48 xl:flex-none" />
        </div>
      </div>
      <div className="@container mt-3 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
        <div className="hidden h-8 rounded-t-xl bg-neutral-50 @2xl:block" />
        {repeat(12, (index) => (
          <div key={index} className="flex items-center gap-3 px-3 py-2.5">
            <Skeleton className="size-8" isRound />
            <div className="mr-auto space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-2.5 w-40" />
            </div>
            {repeat(4, (column) => (
              <Skeleton key={column} className="mr-10 hidden h-3 w-20 @2xl:block" />
            ))}
            <Skeleton className="h-7 w-16" />
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}

export function ReviewSkeleton() {
  return (
    <SkeletonPage>
      <Breadcrumb
        parents={[DASHBOARD_CRUMB, EMPLOYEES_CRUMB]}
        current={{ label: <Skeleton className="h-3 w-24" />, icon: "user" }}
        action={<Skeleton className="h-8 w-14 shrink-0 sm:w-40" />}
      />
      <div className="rounded-xl border border-neutral-200">
        <div className="flex flex-col gap-4 rounded-t-xl bg-neutral-50 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="size-12" isRound />
            <div className="space-y-2">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-5 sm:flex">
            {repeat(4, (index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-6 w-10" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-3 border-t border-neutral-200 p-4">
          <Skeleton className="h-5 w-40" />
          {repeat(3, (area) => (
            <div key={area} className="flex items-center gap-4">
              <Skeleton className="hidden h-4 w-32 sm:block" />
              <Skeleton className="h-12 flex-1" />
            </div>
          ))}
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-28" />
          <Skeleton className="ml-auto h-9 w-28" />
        </div>
      </div>
    </SkeletonPage>
  );
}
