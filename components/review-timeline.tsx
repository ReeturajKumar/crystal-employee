import { ScoreBar } from "@/components/score-bar";
import { ScoreChange } from "@/components/score-change";
import { formatMonth } from "@/lib/months";
import type { Review } from "@/lib/reviews";
import { getAverage, SCORE_FIELDS } from "@/lib/scores";

/** Expects reviews newest first. Adapts to the width of its container. */
export function ReviewTimeline({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <p className="mt-2 text-sm text-neutral-600">
        No reviews yet. The first one will appear here once it is saved.
      </p>
    );
  }

  return (
    <div className="@container mt-3">
      <ol className="ml-1.5 border-l border-neutral-200">
        {reviews.map((review, index) => {
          const previous = reviews[index + 1];
          return (
            <li key={review.id} className="relative pb-5 pl-5 last:pb-0">
              <span
                aria-hidden
                className="absolute top-1 -left-1.5 size-3 rounded-full border-2 border-white bg-black"
              />
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <h3 className="font-semibold">{formatMonth(review.review_month)}</h3>
                <p className="text-neutral-600 tabular-nums">
                  {getAverage(review).toFixed(1)} average
                </p>
              </div>
              <div className="mt-2 grid gap-2 @3xl:grid-cols-2 @3xl:gap-10">
                <dl className="space-y-1 text-sm">
                  {SCORE_FIELDS.map((field) => (
                    <div key={field.key} className="flex items-center justify-between gap-4">
                      <dt className="text-neutral-600">{field.label}</dt>
                      <dd className="flex items-center gap-3">
                        <ScoreChange
                          current={review[field.key]}
                          previous={previous?.[field.key]}
                        />
                        <ScoreBar score={review[field.key]} />
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="text-sm wrap-break-word whitespace-pre-line text-neutral-700">
                  {review.comment}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
