"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/manager", label: "Dashboard", icon: "dashboard" },
  { href: "/manager/team", label: "All employees", icon: "users" },
  { href: "/manager/team?show=to-review", label: "To review", icon: "clock" },
  { href: "/manager/team?show=done", label: "Done", icon: "check" },
];

export function SidebarNav({ pendingCount }: { pendingCount: number }) {
  const pathname = usePathname();
  const show = useSearchParams().get("show");
  // Review pages sit under Employees, as in the breadcrumb.
  const section = pathname === "/manager" ? pathname : "/manager/team";
  const requested = show && pathname === "/manager/team" ? `${section}?show=${show}` : section;
  const current = LINKS.some(({ href }) => href === requested) ? requested : section;

  return (
    <nav aria-label="Main" className="mt-2 flex flex-wrap gap-0.5 lg:flex-col">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={link.href === current ? "page" : undefined}
          className={`items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black aria-[current=page]:bg-black aria-[current=page]:font-medium aria-[current=page]:text-white lg:gap-2.5 ${
            link.label === "Done" && link.href !== current ? "hidden lg:flex" : "flex"
          }`}
        >
          <Icon name={link.icon} className="hidden size-4 sm:block" />
          {link.label}
          {link.label === "To review" && (
            <span className="tabular-nums opacity-70 lg:ml-auto">{pendingCount}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
