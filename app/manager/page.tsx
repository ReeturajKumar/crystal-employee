import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChartCard } from "@/app/manager/chart-card";
import { DASHBOARD_CRUMB } from "@/app/manager/crumbs";
import { MonthSelect } from "@/app/manager/month-select";
import { DashboardSkeleton } from "@/app/manager/skeletons";
import {
  ChangeBars,
  type ChangeCounts,
  LevelBlocks,
  ProgressGauge,
  TeamMap,
  TeamworkSpread,
} from "@/app/manager/team-charts";
import { TrendChart } from "@/app/manager/trend-chart";
import { Breadcrumb } from "@/components/breadcrumb";
import { Icon } from "@/components/icon";
import { getLevel, LEVELS } from "@/lib/levels";
import { formatMonth } from "@/lib/months";
import type { Review } from "@/lib/reviews";
import { getAverage, type ScoreKey } from "@/lib/scores";
import { requireUser } from "@/lib/session";
import { getMonthlyFigures, getTeam } from "@/lib/team";

export const metadata: Metadata = { title: "Dashboard" };

export default function ManagerPage({ searchParams }: PageProps<"/manager">) {
  return (
    <>
      <Breadcrumb current={DASHBOARD_CRUMB} />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/manager">, "searchParams">) {
  await requireUser("manager");

  const { month: requestedMonth } = await searchParams;
  const { month: currentMonth, members, reviews } = await getTeam();
  const figures = getMonthlyFigures(reviews);
  const pending = members.filter((member) => !member.isDone);

  // Default to the latest month with everyone reviewed, so a half-done month doesn't skew it.
  const selected =
    figures.find(({ month }) => month === requestedMonth) ??
    figures.findLast((figure) => figure.reviews.length === members.length) ??
    figures.at(-1);
  const previous = selected && figures[figures.indexOf(selected) - 1];
  // Trends stop at the selected month, so a later half-done month can't distort them.
  const history = selected ? figures.slice(0, figures.indexOf(selected) + 1) : [];

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          level={1}
          title="Team Performance Overview"
          description="Track scores and see how the team is changing month by month"
        />
        <div className="flex shrink-0 gap-2">
          {selected && (
            <MonthSelect
              months={figures.map(({ month }) => month).reverse()}
              selected={selected.month}
            />
          )}
          {pending.length > 0 && (
            <Link
              href={`/manager/${pending[0].id}`}
              className="flex h-9 items-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              <Icon name="plus" className="size-4" />
              Write review
            </Link>
          )}
        </div>
      </div>

      {selected ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ChartCard
            label="Team average"
            value={selected.average.toFixed(1)}
            note="out of 5"
            change={{ current: selected.average, previous: previous?.average }}
            title="Team Score Trend"
            description="How the overall average is moving"
          >
            <TrendChart
              points={history.map(({ month, average }) => ({ month, value: average }))}
              selectedMonth={selected.month}
              variant="area"
            />
          </ChartCard>
          <LevelsCard reviews={selected.reviews} />
          <AreaCard
            area="attendance"
            label="Attendance"
            title="Attendance Insights"
            description="Spot months with more absences"
            variant="line"
            {...{ history, selected, previous }}
          />
          <AreaCard
            area="output_quality"
            label="Output quality"
            title="Output Quality Trend"
            description="How the quality of work is changing"
            variant="callout"
            {...{ history, selected, previous }}
          />
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-neutral-200 p-6 text-sm text-neutral-600">
          No reviews yet. The charts will appear after the first review is saved.
        </p>
      )}

      <div className="mt-4">
        <SectionHeading
          level={2}
          title="Review Progress & People"
          description="Monitor this month's reviews and see who needs support"
        />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ChartCard
          label="Reviews done"
          value={`${Math.round(((members.length - pending.length) / members.length) * 100)}%`}
          note={`${members.length - pending.length} of ${members.length} in ${formatMonth(currentMonth)}`}
          title="Review Progress"
          description="How many check-ins are finished"
        >
          <ProgressGauge done={members.length - pending.length} total={members.length} />
        </ChartCard>
        {selected && (
          <>
            <ChartCard
              label="Teamwork"
              value={selected.areas.teamwork.toFixed(1)}
              note="average out of 5"
              change={{ current: selected.areas.teamwork, previous: previous?.areas.teamwork }}
              title="Teamwork Scores"
              description="One bar per person, stacked by score"
            >
              <TeamworkSpread months={previous ? [previous, selected] : [selected]} />
            </ChartCard>
            <ChangesCard current={selected.reviews} previous={previous?.reviews ?? []} />
            <ChartCard
              label="People reviewed"
              value={String(selected.reviews.length)}
              note={`in ${formatMonth(selected.month)}`}
              title="Team Map"
              description="Shaded by level. Select a person to open"
            >
              <TeamMap members={members} reviews={selected.reviews} />
            </ChartCard>
          </>
        )}
      </div>
    </>
  );
}

type SectionHeadingProps = { level: 1 | 2; title: string; description: string };

function SectionHeading({ level, title, description }: SectionHeadingProps) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div>
      <Heading className="text-lg font-medium tracking-tight">{title}</Heading>
      <p className="text-sm text-neutral-600">{description}</p>
    </div>
  );
}

type Figures = ReturnType<typeof getMonthlyFigures>;

type AreaCardProps = {
  area: ScoreKey;
  label: string;
  title: string;
  description: string;
  variant: "line" | "callout";
  history: Figures;
  selected: Figures[number];
  previous?: Figures[number];
};

function AreaCard({ area, variant, history, selected, previous, ...text }: AreaCardProps) {
  return (
    <ChartCard
      {...text}
      value={selected.areas[area].toFixed(1)}
      note="average out of 5"
      change={{ current: selected.areas[area], previous: previous?.areas[area] }}
    >
      <TrendChart
        points={history.map(({ month, areas }) => ({ month, value: areas[area] }))}
        selectedMonth={selected.month}
        variant={variant}
      />
    </ChartCard>
  );
}

function LevelsCard({ reviews }: { reviews: Review[] }) {
  const averages = reviews.map(getAverage);
  const strongCount = averages.filter((average) => getLevel(average) === LEVELS[0]).length;
  return (
    <ChartCard
      label="Performance levels"
      value={String(strongCount)}
      note={strongCount === 1 ? "strong performer" : "strong performers"}
      title="Performance Breakdown"
      description="Strong is 4.5 and up, support below 3.5"
    >
      <LevelBlocks averages={averages} />
    </ChartCard>
  );
}

function ChangesCard({ current, previous }: { current: Review[]; previous: Review[] }) {
  const counts: ChangeCounts = { improved: 0, same: 0, dropped: 0 };
  for (const review of current) {
    const before = previous.find(({ employee_id }) => employee_id === review.employee_id);
    if (!before) continue;
    const difference = getAverage(review) - getAverage(before);
    counts[difference > 0 ? "improved" : difference < 0 ? "dropped" : "same"] += 1;
  }
  const hasComparison = counts.improved + counts.same + counts.dropped > 0;

  return (
    <ChartCard
      label="Average went up"
      value={hasComparison ? String(counts.improved) : "–"}
      note="compared with the month before"
      title="Progress Overview"
      description="Who improved, stayed or slipped back"
    >
      {hasComparison ? (
        <ChangeBars counts={counts} />
      ) : (
        <p className="pb-8 text-xs text-neutral-600">There is no earlier month to compare with.</p>
      )}
    </ChartCard>
  );
}
