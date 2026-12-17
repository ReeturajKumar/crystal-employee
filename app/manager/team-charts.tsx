import Link from "next/link";
import { getInitials } from "@/components/avatar";
import { getLevel, LEVELS } from "@/lib/levels";
import { formatShortMonth } from "@/lib/months";
import type { Review } from "@/lib/reviews";
import { getAverage, SCORES } from "@/lib/scores";
import type { TeamMember } from "@/lib/team";

/** Blocks sized by how many people are at each level, with a legend. */
export function LevelBlocks({ averages }: { averages: number[] }) {
  const gap = 3;
  const levels = LEVELS.map((level) => ({
    ...level,
    count: averages.filter((average) => getLevel(average) === level).length,
  }));
  const shown = levels.filter((level) => level.count > 0);
  const unit = (200 - gap * (shown.length - 1)) / averages.length;

  return (
    <>
      <svg viewBox="0 0 200 40" aria-hidden className="w-full">
        {shown.map((level, index) => {
          const before = shown.slice(0, index).reduce((sum, { count }) => sum + count, 0);
          return (
            <rect
              key={level.label}
              x={before * unit + index * gap}
              width={level.count * unit}
              height="40"
              rx="6"
              className={level.block}
            />
          );
        })}
      </svg>
      <ul className="mt-2 space-y-0.5 text-xs">
        {levels.map((level) => (
          <li key={level.label} className="flex items-center gap-2">
            <span aria-hidden className={`size-2.5 rounded-xs ${level.dot}`} />
            <span title={level.range}>{level.label}</span>
            <span className="ml-auto tabular-nums">{level.count}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** One line per finished review; the hatched part is still to do. */
export function ProgressGauge({ done, total }: { done: number; total: number }) {
  const unit = 200 / total;
  return (
    <>
      <svg viewBox="0 0 200 72" aria-hidden className="w-full">
        <defs>
          <pattern
            id="hatch"
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line y2="4" strokeWidth="2" className="stroke-neutral-200" />
          </pattern>
        </defs>
        <rect width="200" height="72" rx="6" fill="url(#hatch)" />
        {done > 0 && <rect width={done * unit} height="72" rx="6" className="fill-neutral-300" />}
        {Array.from({ length: done }, (_, index) => (
          <line
            key={index}
            x1={(index + 0.5) * unit}
            x2={(index + 0.5) * unit}
            y1="12"
            y2="60"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="stroke-black"
          />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-xs">
        <span>0%</span>
        <span>100%</span>
      </div>
    </>
  );
}

const MIN_ROWS = 12;

type SpreadMonth = { month: string; reviews: Review[] };

/** How many people got each teamwork score: one bar per person, one block per month. */
export function TeamworkSpread({ months }: { months: SpreadMonth[] }) {
  const counts = months.map(({ reviews }) =>
    SCORES.map((score) => reviews.filter((review) => review.teamwork === score).length),
  );
  const rows = Math.max(MIN_ROWS, ...counts.flat());

  return (
    <div className="flex gap-3">
      {months.map(({ month }, monthIndex) => (
        <div key={month} className="flex-1 text-center text-xs text-neutral-600">
          <div className="grid grid-cols-5 gap-0.5">
            {SCORES.map((score, scoreIndex) => {
              const count = counts[monthIndex][scoreIndex];
              return (
                <div
                  key={score}
                  title={`Score ${score}: ${count} ${count === 1 ? "person" : "people"}`}
                  className="flex flex-col-reverse gap-0.5"
                >
                  <span className="sr-only">
                    {count} scored {score}
                  </span>
                  {Array.from({ length: rows }, (_, row) => (
                    <span
                      key={row}
                      aria-hidden
                      className={`h-1 rounded-xs ${row < count ? "bg-black" : "bg-neutral-200"}`}
                    />
                  ))}
                </div>
              );
            })}
            {SCORES.map((score) => (
              <span key={score} aria-hidden>
                {score}
              </span>
            ))}
          </div>
          <p className="mt-0.5 font-medium text-black">{formatShortMonth(month)}</p>
        </div>
      ))}
    </div>
  );
}

const CHANGE_BARS = [
  { key: "improved", label: "Went up", fill: "fill-black" },
  { key: "same", label: "Same", fill: "fill-neutral-400" },
  { key: "dropped", label: "Went down", fill: "fill-neutral-300" },
] as const;

export type ChangeCounts = Record<(typeof CHANGE_BARS)[number]["key"], number>;

/** How many people's averages rose, stayed or fell. */
export function ChangeBars({ counts }: { counts: ChangeCounts }) {
  const total = counts.improved + counts.same + counts.dropped;
  return (
    <ul className="space-y-3 pb-1 text-xs">
      {CHANGE_BARS.map((bar) => {
        const width = (counts[bar.key] / total) * 100;
        return (
          <li key={bar.key} className="flex items-center gap-2">
            <span className="w-16 shrink-0">{bar.label}</span>
            <svg
              viewBox="0 0 100 18"
              preserveAspectRatio="none"
              aria-hidden
              className="h-5 min-w-0 flex-1"
            >
              <rect width="100" height="18" className="fill-neutral-100" />
              <rect width={width} height="18" className={bar.fill} />
            </svg>
            <span className="w-5 text-right font-medium tabular-nums">{counts[bar.key]}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Everyone at a glance, coloured by level. Each tile opens that person's page. */
export function TeamMap({ members, reviews }: { members: TeamMember[]; reviews: Review[] }) {
  return (
    <ul className="grid grid-cols-5 gap-1 text-xs font-medium">
      {members.map((member) => {
        const review = reviews.find(({ employee_id }) => employee_id === member.id);
        const average = review && getAverage(review);
        const label = `${member.name}: ${average ? average.toFixed(1) : "not reviewed"}`;
        return (
          <li key={member.id}>
            <Link
              href={`/manager/${member.id}`}
              title={label}
              aria-label={label}
              className={`flex h-6 items-center justify-center rounded-md hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-black ${
                average ? getLevel(average).tile : "border border-dashed border-neutral-400 text-neutral-600"
              }`}
            >
              {getInitials(member.name)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
