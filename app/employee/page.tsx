import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedbackTable } from "@/app/employee/feedback-table";
import { ChartCard } from "@/components/chart-card";
import { ScoreChange } from "@/components/score-change";
import { SectionHeading } from "@/components/section-heading";
import {
  ChartCardSkeleton,
  HeadingSkeleton,
  Skeleton,
  SkeletonPage,
} from "@/components/skeleton";
import { TrendChart } from "@/components/trend-chart";
import { formatMonth } from "@/lib/months";
import { getEmployeeReviews, type Review } from "@/lib/reviews";
import { getAverage, type ScoreKey } from "@/lib/scores";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My reviews" };

const AREA_CARDS: {
  area: ScoreKey;
  label: string;
  title: string;
  description: string;
  variant: "line" | "callout";
}[] = [
  {
    area: "output_quality",
    label: "Output quality",
    title: "Output Quality Trend",
    description: "How the quality of your work is changing",
    variant: "callout",
  },
  {
    area: "attendance",
    label: "Attendance",
    title: "Attendance Trend",
    description: "Showing up and being on time",
    variant: "line",
  },
  {
    area: "teamwork",
    label: "Teamwork",
    title: "Teamwork Trend",
    description: "How well you work with others",
    variant: "line",
  },
];

export default function EmployeePage() {
  return (
    <Suspense fallback={<MyReviewsSkeleton />}>
      <MyReviews />
    </Suspense>
  );
}

async function MyReviews() {
  // The ID comes from the signed session, so employees can only load their own reviews.
  const employee = await requireUser("employee");
  const reviews = await getEmployeeReviews(employee.id);
  const [latest, previous] = reviews;

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          level={1}
          title="My Performance Overview"
          description="Your monthly scores and your manager's feedback"
        />
        {latest && (
          <p className="w-fit shrink-0 rounded-lg border border-neutral-200 px-2.5 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm">
            <span className="text-neutral-600">Latest review: </span>
            <span className="font-medium">{formatMonth(latest.review_month)}</span>
          </p>
        )}
      </div>

      {latest && (
        // Phones and tablets: small tiles with a mini column chart each.
        <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:hidden">
          <ScoreTile
            label="My average"
            values={reviews.map(getAverage)}
            format={(value) => value.toFixed(1)}
          />
          {AREA_CARDS.map(({ area, label }) => (
            <ScoreTile
              key={area}
              label={label}
              values={reviews.map((review) => review[area])}
              format={String}
            />
          ))}
        </dl>
      )}

      {latest ? (
        <div className="mt-3 hidden gap-3 lg:grid lg:grid-cols-4">
          <ChartCard
            label="My average"
            value={getAverage(latest).toFixed(1)}
            note="out of 5"
            change={{ current: getAverage(latest), previous: previous && getAverage(previous) }}
            title="Overall Score Trend"
            description="How your average across all three areas is moving"
          >
            <TrendChart
              points={toPoints(reviews, getAverage)}
              selectedMonth={latest.review_month}
              variant="area"
            />
          </ChartCard>
          {AREA_CARDS.map(({ area, variant, ...text }) => (
            <ChartCard
              key={area}
              {...text}
              value={String(latest[area])}
              note="out of 5"
              change={{ current: latest[area], previous: previous?.[area] }}
            >
              <TrendChart
                points={toPoints(reviews, (review) => review[area])}
                selectedMonth={latest.review_month}
                variant={variant}
              />
            </ChartCard>
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-xl border border-neutral-200 p-6 text-sm text-neutral-600">
          No reviews yet. Your scores and feedback will appear here after your first review.
        </p>
      )}

      {latest && (
        <>
          <div className="mt-4">
            <SectionHeading
              level={2}
              title="Feedback History"
              description="Select a month to read the full review"
            />
          </div>
          <section
            aria-label="Feedback history"
            className="@container mt-3 rounded-xl border border-neutral-200"
          >
            <FeedbackTable reviews={reviews} />
          </section>
        </>
      )}
    </>
  );
}

// Column heights for scores 1 to 5.
const MINI_HEIGHTS = ["h-1", "h-2", "h-3", "h-4", "h-5"];
const MINI_MONTHS = 6;

type ScoreTileProps = { label: string; values: number[]; format: (value: number) => string };

/** A compact score for small screens: latest value, change, and a column per recent month. Values newest first. */
function ScoreTile({ label, values, format }: ScoreTileProps) {
  const [latest, previous] = values;
  const recent = values.slice(0, MINI_MONTHS).toReversed();

  return (
    <div className="rounded-xl border border-neutral-200 p-2.5">
      <dt className="truncate text-xs text-neutral-600">{label}</dt>
      <dd className="mt-1 flex items-end justify-between gap-2">
        <span className="flex flex-col">
          <span className="text-lg/tight font-medium tracking-tight tabular-nums">
            {format(latest)}
            <span className="text-xs font-normal text-neutral-600"> / 5</span>
          </span>
          <span className="h-4">
            <ScoreChange current={latest} previous={previous} />
          </span>
        </span>
        <span aria-hidden className="flex items-end gap-0.5">
          {recent.map((value, index) => (
            <span
              key={index}
              className={`w-1.5 rounded-t-xs ${MINI_HEIGHTS[Math.round(value) - 1]} ${
                index === recent.length - 1 ? "bg-black" : "bg-neutral-300"
              }`}
            />
          ))}
        </span>
      </dd>
    </div>
  );
}

/** Oldest first, as the charts draw left to right. Expects reviews newest first. */
function toPoints(reviews: Review[], getValue: (review: Review) => number) {
  return reviews.toReversed().map((review) => ({
    month: review.review_month,
    value: getValue(review),
  }));
}

function MyReviewsSkeleton() {
  return (
    <SkeletonPage>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <HeadingSkeleton />
        <Skeleton className="h-9 w-52" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:hidden">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-18 rounded-xl" />
        ))}
      </div>
      <div className="mt-3 hidden gap-3 lg:grid lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <ChartCardSkeleton key={item}>
            <Skeleton className="h-28" />
          </ChartCardSkeleton>
        ))}
      </div>
      <div className="mt-4">
        <HeadingSkeleton />
      </div>
      <div className="mt-3 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
        <Skeleton className="h-8 rounded-t-xl rounded-b-none" />
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex items-center gap-6 px-3 py-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="hidden h-3 flex-1 sm:block" />
            <Skeleton className="ml-auto h-6 w-16" />
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}
