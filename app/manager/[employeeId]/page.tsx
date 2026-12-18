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
        <div className="flex flex-col gap-4 rounded-t-xl bg-neutral-50 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={employee.name} size="large" />
            <div>
              <div className="flex flex-wrap items-center gap-x-2">
                <h1 className="text-lg font-medium tracking-tight">{employee.name}</h1>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    isDone ? "bg-neutral-200 text-neutral-700" : "bg-black text-white"
                  }`}
                >
                  {isDone ? "✓ Done" : "Review due"}
                </span>
              </div>
              <p className="text-sm text-neutral-600">{employee.email}</p>
            </div>
          </div>
          {latest && <LatestScores latest={latest} previous={previous} />}
        </div>

        <div aria-live="polite" className="border-t border-neutral-200 p-4">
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

function LatestScores({ latest, previous }: { latest: Review; previous?: Review }) {
  const figures = [
    {
      label: "Average",
      value: getAverage(latest).toFixed(1),
      change: { current: getAverage(latest), previous: previous && getAverage(previous) },
    },
    ...SCORE_FIELDS.map(({ key, label }) => ({
      label,
      value: String(latest[key]),
      change: { current: latest[key], previous: previous?.[key] },
    })),
  ];

  return (
    <section aria-label={`Scores in ${formatMonth(latest.review_month)}`}>
      <p className="text-xs text-neutral-600 lg:text-right">
        Scores in {formatMonth(latest.review_month)}
      </p>
      <dl className="mt-1 grid grid-cols-2 gap-y-2 sm:flex sm:divide-x sm:divide-neutral-200">
        {figures.map(({ label, value, change }) => (
          <div key={label} className="sm:px-5 sm:first:pl-0 sm:last:pr-0">
            <dt className="text-xs text-neutral-600">{label}</dt>
            <dd className="flex items-baseline gap-1.5">
              <span className="text-xl font-medium tabular-nums">{value}</span>
              <ScoreChange {...change} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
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
