import { RoleLayout } from "@/components/role-layout";

export default function EmployeeLayout({ children }: LayoutProps<"/employee">) {
  return <RoleLayout role="employee">{children}</RoleLayout>;
}
