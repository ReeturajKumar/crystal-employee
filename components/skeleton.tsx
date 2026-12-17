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

/** Same shape as a review timeline. */
export function TimelineSkeleton() {
  return (
    <div className="mt-4 space-y-6">
      {[1, 2, 3].map((item) => (
        <div key={item} className="space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}
