"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

/** The open page as a shortcut's href would spell it. */
export function useShortcutHref() {
  const pathname = usePathname();
  const sort = useSearchParams().get("sort");
  return sort ? `${pathname}?sort=${sort}` : pathname;
}

/** A shortcut below the main menu. Highlighted while its page or sorting is open. */
export function SidebarLink({ href, children }: { href: string; children: ReactNode }) {
  const current = useShortcutHref();

  return (
    <Link
      href={href}
      aria-current={href === current ? "true" : undefined}
      className="flex items-center gap-2.5 rounded-lg px-2.5 py-1 text-sm hover:bg-neutral-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black aria-[current=true]:bg-neutral-100 aria-[current=true]:font-medium"
    >
      {children}
    </Link>
  );
}
