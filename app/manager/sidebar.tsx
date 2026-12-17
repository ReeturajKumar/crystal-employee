import Link from "next/link";
import { SidebarLink } from "@/app/manager/sidebar-link";
import { SidebarNav } from "@/app/manager/sidebar-nav";
import { SidebarSearch } from "@/app/manager/sidebar-search";
import { Avatar } from "@/components/avatar";
import { Icon, type IconName } from "@/components/icon";
import { Logo } from "@/components/logo";
import { ScoreChange } from "@/components/score-change";
import { SCORE_FIELDS, type ScoreKey } from "@/lib/scores";
import { requireUser } from "@/lib/session";
import { getTeam, hasDropped } from "@/lib/team";

const MAX_DROPPED = 4;

const AREA_ICONS: Record<ScoreKey, IconName> = {
  output_quality: "star",
  attendance: "calendar",
  teamwork: "users",
};

const headingClasses = "mt-3 mb-1 px-2.5 text-xs tracking-wide text-neutral-500 uppercase";

export async function Sidebar() {
  await requireUser("manager");
  const { members } = await getTeam();
  const pendingCount = members.filter((member) => !member.isDone).length;
  const dropped = members.filter(hasDropped).slice(0, MAX_DROPPED);

  return (
    <aside className="relative flex shrink-0 flex-col border-b border-neutral-200 p-3 lg:w-60 lg:scrollbar-none lg:overflow-y-auto lg:border-r lg:border-b-0">
      <Link
        href="/manager"
        className="self-start rounded-sm px-1 focus-visible:outline-2 focus-visible:outline-black"
      >
        <Logo className="h-8" />
      </Link>
      <SidebarSearch />
      <SidebarNav pendingCount={pendingCount} />

      <div className="hidden lg:block">
        {dropped.length > 0 && (
          <>
            <h2 className={headingClasses}>Average went down</h2>
            {dropped.map((member) => (
              <SidebarLink key={member.id} href={`/manager/${member.id}`}>
                <Avatar name={member.name} size="tiny" />
                <span className="mr-auto">{member.name}</span>
                <ScoreChange
                  current={member.latest!.average}
                  previous={member.previousAverage}
                />
              </SidebarLink>
            ))}
          </>
        )}

        <h2 className={headingClasses}>Lowest scores first</h2>
        {SCORE_FIELDS.map((field) => (
          <SidebarLink key={field.key} href={`/manager/team?sort=${field.key}`}>
            <span className="flex size-6 items-center justify-center rounded-md bg-black text-white">
              <Icon name={AREA_ICONS[field.key]} className="size-3.5" />
            </span>
            {field.label}
          </SidebarLink>
        ))}
      </div>
    </aside>
  );
}
