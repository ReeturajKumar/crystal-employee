import { Sidebar } from "@/app/manager/sidebar";
import { AppShell } from "@/components/app-shell";

export default function ManagerLayout({ children }: LayoutProps<"/manager">) {
  return (
    <AppShell role="manager" sidebar={<Sidebar />}>
      {children}
    </AppShell>
  );
}
