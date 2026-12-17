import { ScoreChange } from "@/components/score-change";
import { formatMonth, formatShortMonth } from "@/lib/months";
import type { Review } from "@/lib/reviews";
import type { ScoreKey } from "@/lib/scores";

// Column heights for scores 1 to 5, in equal steps from zero.
const COLUMN_HEIGHTS = ["h-3", "h-6", "h-9", "h-12", "h-15"];
const MAX_MONTHS = 6;

type ScoreTrendProps = { label: string; scoreKey: ScoreKey; reviews: Review[] };

/** One area's latest score, with a column for each recent month. Expects newest first. */
export function ScoreTrend({ label, scoreKey, reviews }: ScoreTrendProps) {
  const [latest, previous] = reviews;
  const recent = reviews.slice(0, MAX_MONTHS).reverse();

  return (
    <section className="flex items-end justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5">
      <div className="self-start">
        <h2 className="text-sm text-neutral-600">{label}</h2>
        <p className="mt-2 text-3xl font-semibold">
          {latest[scoreKey]}
          <span className="text-base font-normal text-neutral-600"> of 5</span>
        </p>
        <p className="mt-1">
          <ScoreChange current={latest[scoreKey]} previous={previous?.[scoreKey]} />
        </p>
      </div>
      <ol className="flex items-end gap-2 text-center text-xs text-neutral-600">
        {recent.map((review) => (
          <li key={review.id}>
            <span className="sr-only">{formatMonth(review.review_month)}: </span>
            <span className="tabular-nums">{review[scoreKey]}</span>
            <span
              aria-hidden
              className={`mx-auto mt-1 block w-5 rounded-t-sm ${COLUMN_HEIGHTS[review[scoreKey] - 1]} ${
                review === latest ? "bg-black" : "bg-neutral-300"
              }`}
            />
            <span aria-hidden className="mt-1 block">
              {formatShortMonth(review.review_month)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
