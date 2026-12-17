"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

/** A shortcut below the main menu. Highlighted while its page or sorting is open. */
export function SidebarLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const sort = useSearchParams().get("sort");
  const current = sort ? `${pathname}?sort=${sort}` : pathname;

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
