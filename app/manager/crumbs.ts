import type { Crumb } from "@/components/breadcrumb";

export const DASHBOARD_CRUMB = {
  label: "Dashboard",
  icon: "dashboard",
  href: "/manager",
} satisfies Crumb;

export const EMPLOYEES_CRUMB = {
  label: "Employees",
  icon: "users",
  href: "/manager/team",
} satisfies Crumb;
