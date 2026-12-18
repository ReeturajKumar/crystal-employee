import { AppShell } from "@/components/app-shell";

export default function EmployeeLayout({ children }: LayoutProps<"/employee">) {
  return <AppShell role="employee">{children}</AppShell>;
}
