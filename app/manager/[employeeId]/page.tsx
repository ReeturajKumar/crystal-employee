import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DASHBOARD_CRUMB, EMPLOYEES_CRUMB } from "@/app/manager/crumbs";
import { HistoryDrawer } from "@/app/manager/[employeeId]/history-drawer";
import { ReviewForm } from "@/app/manager/[employeeId]/review-form";
import { ReviewSkeleton } from "@/app/manager/skeletons";
import { Avatar } from "@/components/avatar";
import { Breadcrumb } from "@/components/breadcrumb";
import { Icon } from "@/components/icon";
import { ReviewTimeline } from "@/components/review-timeline";
import { ScoreChange } from "@/components/score-change";
import { formatMonth, getCurrentMonth } from "@/lib/months";
import { getEmployeeReviews, type Review } from "@/lib/reviews";
import { getAverage, SCORE_FIELDS } from "@/lib/scores";
import { requireUser } from "@/lib/session";
import { getTeam } from "@/lib/team";
import { EMPLOYEES } from "@/lib/users";

export const metadata: Metadata = { title: "Monthly review" };

export default function ReviewPage({ params }: PageProps<"/manager/[employeeId]">) {
  return (
    <Suspense fallback={<ReviewSkeleton />}>
      <EmployeeReview params={params} />
    </Suspense>
  );
}

async function EmployeeReview({
  params,
}: Pick<PageProps<"/manager/[employeeId]">, "params">) {
  await requireUser("manager");

  const { employeeId } = await params;
  const employee = EMPLOYEES.find((candidate) => candidate.id === employeeId);
  if (!employee) notFound();

  const month = getCurrentMonth();
  const reviews = await getEmployeeReviews(employee.id);
  const [latest, previous] = reviews;

  const isDone = latest?.review_month === month;

  const statusBadge = (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${
        isDone ? "bg-neutral-200 text-neutral-700" : "bg-black text-white"
      }`}
    >
      {isDone ? "✓ Done" : "Review due"}
    </span>
  );

  return (
    <>
      <Breadcrumb
        parents={[DASHBOARD_CRUMB, EMPLOYEES_CRUMB]}
        current={{ label: employee.name, icon: "user" }}
        action={
          <HistoryDrawer name={employee.name} count={reviews.length}>
            <ReviewTimeline reviews={reviews} />
          </HistoryDrawer>
        }
      />

      <section className="rounded-xl border border-neutral-200 bg-white">
        <div className="flex flex-col gap-3 rounded-t-xl bg-neutral-50 p-3 sm:gap-4 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden sm:contents">
              <Avatar name={employee.name} size="large" />
            </span>
            <div className="mr-auto min-w-0">
              <div className="flex flex-wrap items-center gap-x-2">
                <h1 className="text-base font-medium tracking-tight sm:text-lg">{employee.name}</h1>
                <span className="hidden sm:inline">{statusBadge}</span>
              </div>
              <p className="truncate text-xs text-neutral-600 sm:text-sm">{employee.email}</p>
            </div>
            {/* Phones: the badge takes the right-hand corner so the name keeps its line. */}
            <span className="shrink-0 sm:hidden">{statusBadge}</span>
          </div>
          {latest && <LatestScores latest={latest} previous={previous} />}
        </div>

        <div aria-live="polite" className="border-t border-neutral-200 p-3 sm:p-4">
          {isDone ? (
            <ReviewDone employee={employee} review={latest} />
          ) : (
            <>
              <h2 className="text-sm font-semibold">{formatMonth(month)} review</h2>
              <ReviewForm
                key={`${employee.id}-${month}`}
                employeeId={employee.id}
                month={month}
                lastScores={latest}
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}

// Fits four tiles across a 320px phone.
const SHORT_LABELS = { output_quality: "Output", attendance: "Attend.", teamwork: "Team" };

function LatestScores({ latest, previous }: { latest: Review; previous?: Review }) {
  const figures = [
    {
      label: "Average",
      short: "Avg",
      value: getAverage(latest).toFixed(1),
      change: { current: getAverage(latest), previous: previous && getAverage(previous) },
    },
    ...SCORE_FIELDS.map(({ key, label }) => ({
      label,
      short: SHORT_LABELS[key],
      value: String(latest[key]),
      change: { current: latest[key], previous: previous?.[key] },
    })),
  ];

  return (
    <section aria-label={`Scores in ${formatMonth(latest.review_month)}`}>
      <p className="text-xs text-neutral-600 lg:text-right">
        Scores in {formatMonth(latest.review_month)}
      </p>
      {/* Phones: four small tiles in one row. Wider: a divided row. */}
      <dl className="mt-1.5 grid grid-cols-4 gap-1.5 sm:mt-1 sm:flex sm:gap-0 sm:divide-x sm:divide-neutral-200">
        {figures.map(({ label, short, value, change }) => (
          <div
            key={label}
            className="min-w-0 rounded-lg border border-neutral-200 bg-white px-1 py-1.5 text-center sm:rounded-none sm:border-0 sm:bg-transparent sm:px-5 sm:py-0 sm:text-left sm:first:pl-0 sm:last:pr-0"
          >
            <dt className="truncate text-[11px] text-neutral-600 sm:text-xs">
              <span aria-hidden className="sm:hidden">{short}</span>
              <span className="sr-only sm:not-sr-only">{label}</span>
            </dt>
            <dd className="flex flex-col items-center sm:flex-row sm:items-baseline sm:gap-1.5">
              <span className="text-lg font-medium tabular-nums sm:text-xl">{value}</span>
              <span className="hidden sm:inline">
                <ScoreChange {...change} />
              </span>
              <ChangePill {...change} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Phones: the change as a small pill under the score, "same" when it didn't move. */
function ChangePill({ current, previous }: { current: number; previous?: number }) {
  if (previous === undefined) return null;
  const difference = Math.round((current - previous) * 10) / 10;
  const text = difference === 0 ? "same" : `${difference > 0 ? "+" : "−"}${Math.abs(difference)}`;
  const label = difference === 0 ? "same as the previous review" : `${difference > 0 ? "up" : "down"} ${Math.abs(difference)} from the previous review`;

  return (
    <span
      className={`mt-0.5 rounded-full px-1.5 text-[10px]/4 font-medium tabular-nums sm:hidden ${
        difference > 0 ? "bg-black text-white" : difference < 0 ? "bg-neutral-200 text-neutral-800" : "text-neutral-500"
      }`}
    >
      <span aria-hidden>{text}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

type ReviewDoneProps = { employee: { id: string; name: string }; review: Review };

async function ReviewDone({ employee, review }: ReviewDoneProps) {
  const { members } = await getTeam();
  // Continue down the list from this employee, then wrap around to the top.
  const position = members.findIndex((member) => member.id === employee.id);
  const next = [...members.slice(position + 1), ...members.slice(0, position)].find(
    (member) => !member.isDone,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-black text-white">
            <Icon name="check" className="size-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">
              {formatMonth(review.review_month)} review saved
            </h2>
            <p className="text-sm text-neutral-600">
              {employee.name.split(" ")[0]} can now read it.
              {!next && " Everyone is reviewed this month."}
            </p>
          </div>
        </div>
        <Link
          href={next ? `/manager/${next.id}` : "/manager/team"}
          className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          {next ? `Next: ${next.name}` : "Back to all employees"}
          <Icon name="arrowRight" className="size-4" />
        </Link>
      </div>

      <figure className="rounded-lg bg-neutral-50 p-4">
        <figcaption className="text-xs font-medium text-neutral-600">Your comment</figcaption>
        <blockquote className="mt-1.5 text-sm whitespace-pre-line text-neutral-900">
          {review.comment}
        </blockquote>
      </figure>
    </div>
  );
}
