import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";

export type Crumb = { label: ReactNode; icon: IconName; href: string };

type BreadcrumbProps = {
  /** Pages above the current one, from the top down. */
  parents?: Crumb[];
  current: Omit<Crumb, "href">;
  /** Shown at the right end of the row. */
  action?: ReactNode;
};

/** A row of arrows, one per level. The current page is the black one. */
export function Breadcrumb({ parents = [], current, action }: BreadcrumbProps) {
  // A top-level page has nowhere to go back to, so it gets no trail.
  if (parents.length === 0) return action ? <div className="mb-2 flex justify-end">{action}</div> : null;
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex text-xs font-medium whitespace-nowrap sm:text-sm">
          {parents.map(({ label, icon, href }) => (
            <li key={href} className="-ml-1.5 shrink-0 first:ml-0">
              <Link
                href={href}
                className="flex rounded-sm text-neutral-200 hover:text-neutral-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <Arrow icon={icon} textClassName="text-black" isCompact>
                  {label}
                </Arrow>
              </Link>
            </li>
          ))}
          <li aria-current="page" className="-ml-1.5 flex min-w-0 text-black first:ml-0">
            <Arrow icon={current.icon} textClassName="text-white">
              {current.label}
            </Arrow>
          </li>
        </ol>
      </nav>
      {action}
    </div>
  );
}

type ArrowProps = {
  icon: IconName;
  textClassName: string;
  /** Icon only on phones, so the current page keeps room for its name. */
  isCompact?: boolean;
  children: ReactNode;
};

/** Takes its fill from the parent's text colour. The ends overlap the middle so no seam shows. */
function Arrow({ icon, textClassName, isCompact, children }: ArrowProps) {
  return (
    <>
      <svg viewBox="0 0 10 28" aria-hidden className="h-7 w-2.5 shrink-0 fill-current">
        <path d="M0 0H10V28H0L10 14Z" />
      </svg>
      <span className="-mx-px flex h-7 min-w-0 items-center bg-current px-2 sm:px-3">
        <span className={`flex min-w-0 items-center gap-1.5 ${textClassName}`}>
          <Icon name={icon} className={`size-4 ${isCompact ? "" : "hidden sm:block"}`} />
          <span className={isCompact ? "sr-only sm:not-sr-only sm:truncate" : "truncate"}>
            {children}
          </span>
        </span>
      </span>
      <svg viewBox="0 0 10 28" aria-hidden className="h-7 w-2.5 shrink-0 fill-current">
        <path d="M0 0L10 14L0 28Z" />
      </svg>
    </>
  );
}
