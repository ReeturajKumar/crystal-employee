"use client";

import { useRef, useState } from "react";
import { Drawer } from "@/components/drawer";
import { Icon } from "@/components/icon";
import { ScoreBar } from "@/components/score-bar";
import { ScoreChange } from "@/components/score-change";
import { formatMonth } from "@/lib/months";
import type { Review } from "@/lib/reviews";
import { getAverage, SCORE_FIELDS, SCORE_NAMES } from "@/lib/scores";

const navButtonClasses =
  "flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-default disabled:text-neutral-400 disabled:hover:bg-transparent";

/**
 * Every review as a row. Selecting one slides its full review in from the right.
 * Expects reviews newest first, and an `@container` parent.
 */
export function FeedbackTable({ reviews }: { reviews: Review[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const review = reviews[selected];
  const previous = reviews[selected + 1];

  function open(index: number) {
    setSelected(index);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <table className="w-full text-left text-sm">
        <thead className="sr-only text-xs text-neutral-600 @2xl:not-sr-only @2xl:table-header-group">
          <tr className="border-b border-neutral-200 bg-neutral-50">
            <th className="rounded-tl-xl py-2 pl-3 font-medium">Month</th>
            {SCORE_FIELDS.map((field) => (
              <th key={field.key} className="py-2 font-medium">
                {field.label}
              </th>
            ))}
            <th className="py-2 font-medium">Average</th>
            <th className="hidden py-2 font-medium @5xl:table-cell">Feedback</th>
            <th className="rounded-tr-xl py-2 pr-3">
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {reviews.map((row, index) => {
            const before = reviews[index + 1];
            return (
              <tr key={row.id} className="relative hover:bg-neutral-50">
                <td className="py-2.5 pl-3 @md:pr-0 pr-2">
                  {/* The button covers the whole row. */}
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => open(index)}
                    className="cursor-pointer text-left font-medium whitespace-nowrap after:absolute after:inset-0 focus-visible:outline-hidden focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-black"
                  >
                    {formatMonth(row.review_month)}
                  </button>
                  <p className="text-xs text-neutral-600 @2xl:hidden">
                    {getAverage(row).toFixed(1)} average
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-neutral-600 @2xl:hidden">
                    {row.comment}
                  </p>
                </td>
                {SCORE_FIELDS.map((field) => (
                  <td key={field.key} className="hidden py-2.5 @2xl:table-cell">
                    <ScoreBar score={row[field.key]} />
                  </td>
                ))}
                <td className="hidden py-2.5 @2xl:table-cell">
                  <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
                    <span className="font-semibold tabular-nums">
                      {getAverage(row).toFixed(1)}
                    </span>
                    <ScoreChange
                      current={getAverage(row)}
                      previous={before && getAverage(before)}
                    />
                  </span>
                </td>
                <td className="hidden max-w-0 py-2.5 pr-4 text-neutral-600 @5xl:table-cell @5xl:w-2/5">
                  <p className="truncate">{row.comment}</p>
                </td>
                <td className="py-2.5 pr-3 text-right">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 p-1.5 text-xs font-medium whitespace-nowrap @md:px-2.5 @md:py-1">
                    <span className="hidden @md:inline">View</span>
                    <Icon name="arrowRight" className="size-3.5" />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <Drawer
        ref={dialogRef}
        title={`${formatMonth(review.review_month)} review`}
        subtitle={`Review ${reviews.length - selected} of ${reviews.length}`}
        closeLabel="Close review"
        footer={
          <div className="flex justify-between gap-2">
            <button
              type="button"
              disabled={!previous}
              onClick={() => setSelected(selected + 1)}
              className={navButtonClasses}
            >
              <Icon name="arrowRight" className="size-3.5 rotate-180" />
              Older
            </button>
            <button
              type="button"
              disabled={selected === 0}
              onClick={() => setSelected(selected - 1)}
              className={navButtonClasses}
            >
              Newer
              <Icon name="arrowRight" className="size-3.5" />
            </button>
          </div>
        }
      >
        <div aria-live="polite">
          <div className="mt-2 rounded-xl border border-neutral-200 p-3">
            <p className="text-xs text-neutral-600">Average</p>
            <p className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-medium tracking-tight tabular-nums">
                {getAverage(review).toFixed(1)}
              </span>
              <span className="text-sm text-neutral-600">out of 5</span>
              <ScoreChange
                current={getAverage(review)}
                previous={previous && getAverage(previous)}
              />
            </p>
          </div>

          <h3 className="mt-5 text-sm font-medium">Scores</h3>
          <dl className="mt-2 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
            {SCORE_FIELDS.map((field) => (
              <div key={field.key} className="flex items-center justify-between gap-4 px-3 py-2.5">
                <dt>
                  <p className="text-sm">{field.label}</p>
                  <p className="text-xs text-neutral-600">{SCORE_NAMES[review[field.key] - 1]}</p>
                </dt>
                <dd className="flex items-center gap-3">
                  <ScoreChange current={review[field.key]} previous={previous?.[field.key]} />
                  <ScoreBar score={review[field.key]} />
                </dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-5 text-sm font-medium">Your manager&apos;s feedback</h3>
          <p className="mt-2 rounded-xl bg-neutral-50 p-3 text-sm wrap-break-word whitespace-pre-line text-neutral-800">
            {review.comment}
          </p>
        </div>
      </Drawer>
    </>
  );
}
