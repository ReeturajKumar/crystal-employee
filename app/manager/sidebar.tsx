import { SidebarLink } from "@/app/manager/sidebar-link";
import { SidebarNav } from "@/app/manager/sidebar-nav";
import { AppSidebar } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { Icon, type IconName } from "@/components/icon";
import { SIDEBAR_HEADING_CLASSES } from "@/components/nav-styles";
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

export async function Sidebar() {
  const user = await requireUser("manager");
  const { members } = await getTeam();
  const dropped = members.filter(hasDropped).slice(0, MAX_DROPPED);

  // Used twice: in the desktop sidebar, and in the menu that slides in on phones.
  const menu = (
    <>
      <SidebarNav
        shortcuts={[
          ...dropped.map((member) => `/manager/${member.id}`),
          ...SCORE_FIELDS.map((field) => `/manager/team?sort=${field.key}`),
        ]}
      />

      {dropped.length > 0 && (
        <>
          <h2 className={SIDEBAR_HEADING_CLASSES}>Average went down</h2>
          {dropped.map((member) => (
            <SidebarLink key={member.id} href={`/manager/${member.id}`}>
              <Avatar name={member.name} size="tiny" />
              <span className="mr-auto">{member.name}</span>
              <ScoreChange current={member.latest!.average} previous={member.previousAverage} />
            </SidebarLink>
          ))}
        </>
      )}

      <h2 className={SIDEBAR_HEADING_CLASSES}>Lowest scores first</h2>
      {SCORE_FIELDS.map((field) => (
        <SidebarLink key={field.key} href={`/manager/team?sort=${field.key}`}>
          <span className="flex size-6 items-center justify-center rounded-md bg-black text-white">
            <Icon name={AREA_ICONS[field.key]} className="size-3.5" />
          </span>
          {field.label}
        </SidebarLink>
      ))}
    </>
  );

  return <AppSidebar user={user}>{menu}</AppSidebar>;
}
