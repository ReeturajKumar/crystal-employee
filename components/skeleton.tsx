import type { ReactNode } from "react";

/** A pulsing grey shape that holds the place of content while it loads. */
export function Skeleton({ className, isRound }: { className: string; isRound?: boolean }) {
  return (
    <span
      aria-hidden
      className={`block animate-pulse bg-neutral-200 motion-reduce:animate-none ${
        isRound ? "rounded-full" : "rounded-md"
      } ${className}`}
    />
  );
}

/** Wraps a page's skeletons and tells screen readers that it is loading. */
export function SkeletonPage({ children }: { children: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">Loading…</span>
      {children}
    </div>
  );
}

/** Same shape as a page or section heading. */
export function HeadingSkeleton() {
  return (
    <div className="space-y-2 py-1">
      <Skeleton className="h-5 w-56" />
      <Skeleton className="h-3 w-72" />
    </div>
  );
}

/** Same shape as `ChartCard`. */
export function ChartCardSkeleton({ children }: { children: ReactNode }) {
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
