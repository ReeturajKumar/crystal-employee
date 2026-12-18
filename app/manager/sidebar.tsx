import Link from "next/link";
import { logout } from "@/app/login/actions";
import { SidebarLink } from "@/app/manager/sidebar-link";
import { MobileMenu } from "@/app/manager/mobile-menu";
import { SidebarNav } from "@/app/manager/sidebar-nav";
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
          <h2 className={headingClasses}>Average went down</h2>
          {dropped.map((member) => (
            <SidebarLink key={member.id} href={`/manager/${member.id}`}>
              <Avatar name={member.name} size="tiny" />
              <span className="mr-auto">{member.name}</span>
              <ScoreChange current={member.latest!.average} previous={member.previousAverage} />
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
    </>
  );

  return (
    // On phones this is a slim bar that stays at the top; the menu button opens the rest.
    <aside className="sticky top-0 z-20 flex shrink-0 flex-col border-b border-neutral-200 bg-white px-3 py-2 lg:relative lg:w-60 lg:scrollbar-none lg:overflow-y-auto lg:border-r lg:border-b-0 lg:p-3">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/manager"
          className="rounded-sm px-1 focus-visible:outline-2 focus-visible:outline-black"
        >
          <Logo className="h-7 lg:h-8" />
        </Link>
        <MobileMenu
          name={user.name}
          role={user.role}
          signOut={
            <form action={logout}>
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <Icon name="signOut" className="size-4" />
                Sign out
              </button>
            </form>
          }
        >
          {menu}
        </MobileMenu>
      </div>
      <div className="hidden lg:block">{menu}</div>
    </aside>
  );
}
