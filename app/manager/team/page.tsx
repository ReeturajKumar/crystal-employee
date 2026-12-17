import type { Metadata } from "next";
import { Suspense } from "react";
import { DASHBOARD_CRUMB, EMPLOYEES_CRUMB } from "@/app/manager/crumbs";
import { TeamSkeleton } from "@/app/manager/skeletons";
import { TeamList } from "@/app/manager/team/team-list";
import { Breadcrumb } from "@/components/breadcrumb";
import { requireUser } from "@/lib/session";
import { getTeam } from "@/lib/team";

export const metadata: Metadata = { title: "Employees" };

export default function TeamPage() {
  return (
    <>
      <Breadcrumb parents={[DASHBOARD_CRUMB]} current={EMPLOYEES_CRUMB} />
      <Suspense fallback={<TeamSkeleton />}>
        <Team />
      </Suspense>
    </>
  );
}

async function Team() {
  await requireUser("manager");
  const { month, members } = await getTeam();

  return <TeamList month={month} members={members} />;
}
