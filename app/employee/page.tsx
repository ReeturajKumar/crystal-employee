import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/breadcrumb";
import { ReviewTimeline } from "@/components/review-timeline";
import { ScoreTrend } from "@/components/score-trend";
import { Skeleton, SkeletonPage, TimelineSkeleton } from "@/components/skeleton";
import { getEmployeeReviews } from "@/lib/reviews";
import { SCORE_FIELDS } from "@/lib/scores";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My reviews" };

export default function EmployeePage() {
  return (
    <>
      <Breadcrumb current={{ label: "My reviews", icon: "user" }} />
      <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">My reviews</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Your monthly scores and your manager&apos;s feedback
      </p>
      <Suspense fallback={<MyReviewsSkeleton />}>
        <MyReviews />
      </Suspense>
    </>
  );
}

function MyReviewsSkeleton() {
  return (
    <SkeletonPage>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {SCORE_FIELDS.map((field) => (
          <div
            key={field.key}
            className="flex items-end justify-between rounded-xl border border-neutral-200 bg-white p-5"
          >
            <div className="space-y-3 self-start">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-24 w-28" />
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-4 sm:p-6">
        <Skeleton className="h-5 w-36" />
        <TimelineSkeleton />
      </div>
    </SkeletonPage>
  );
}

async function MyReviews() {
  // The ID comes from the signed session, so employees can only load their own reviews.
  const employee = await requireUser("employee");
  const reviews = await getEmployeeReviews(employee.id);

  return (
    <>
      {reviews.length > 0 && (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {SCORE_FIELDS.map((field) => (
            <ScoreTrend
              key={field.key}
              label={field.label}
              scoreKey={field.key}
              reviews={reviews}
            />
          ))}
        </div>
      )}
      <section className="mt-4 rounded-xl border border-neutral-200 bg-white p-4 sm:p-6">
        <h2 className="font-semibold">Feedback history</h2>
        <ReviewTimeline reviews={reviews} />
      </section>
    </>
  );
}
