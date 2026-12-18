"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShortcutHref } from "@/app/manager/sidebar-link";
import { Icon, type IconName } from "@/components/icon";

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/manager", label: "Dashboard", icon: "dashboard" },
  { href: "/manager/team", label: "All employees", icon: "users" },
];

/** `shortcuts` are the sidebar links below; when one of them is open, it alone is highlighted. */
export function SidebarNav({ shortcuts }: { shortcuts: string[] }) {
  const pathname = usePathname();
  const shortcutOpen = shortcuts.includes(useShortcutHref());
  // Review pages sit under Employees.
  const current = shortcutOpen ? null : pathname === "/manager" ? "/manager" : "/manager/team";

  return (
    <nav aria-label="Main" className="mt-2 flex flex-wrap gap-0.5 lg:flex-col">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={link.href === current ? "page" : undefined}
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black aria-[current=page]:bg-black aria-[current=page]:font-medium aria-[current=page]:text-white lg:gap-2.5"
        >
          <Icon name={link.icon} className="hidden size-4 sm:block" />
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
