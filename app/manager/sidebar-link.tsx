"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { SHORTCUT_LINK_CLASSES } from "@/components/nav-styles";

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
      className={SHORTCUT_LINK_CLASSES}
    >
      {children}
    </Link>
  );
}
