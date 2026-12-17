"use client";

import { useActionState } from "react";
import { submitReview } from "@/app/manager/[employeeId]/actions";
import {
  MAX_COMMENT_LENGTH,
  SCORE_FIELDS,
  SCORE_NAMES,
  SCORES,
  type Scores,
} from "@/lib/scores";

type ReviewFormProps = {
  employeeId: string;
  month: string;
  /** The previous review, shown next to each area for comparison. */
  lastScores?: Scores;
};

export function ReviewForm({ employeeId, month, lastScores }: ReviewFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitReview.bind(null, employeeId, month),
    null,
  );

  return (
    <form action={formAction} className="@container mt-3">
      <div className="space-y-3">
        {SCORE_FIELDS.map((field) => (
          <fieldset key={field.key} className="@xl:flex @xl:items-center @xl:gap-4">
            <legend className="sr-only">{field.label}</legend>
            <div className="flex items-baseline justify-between gap-2 @xl:block @xl:w-32 @xl:shrink-0">
              <p aria-hidden className="text-sm font-medium">
                {field.label}
              </p>
              {lastScores && (
                <p className="text-xs text-neutral-600">Last time: {lastScores[field.key]}</p>
              )}
            </div>
            <div className="mt-1.5 grid flex-1 grid-cols-5 divide-x divide-neutral-200 rounded-lg border border-neutral-200 @xl:mt-0">
              {SCORES.map((score) => (
                <label
                  key={score}
                  className="relative cursor-pointer py-1.5 text-center text-sm font-medium tabular-nums transition-colors first:rounded-l-lg last:rounded-r-lg not-has-checked:hover:bg-neutral-100 has-checked:bg-black has-checked:text-white has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-black"
                >
                  <input
                    type="radio"
                    name={field.key}
                    value={score}
                    required
                    defaultChecked={state?.values[field.key] === score}
                    className="sr-only"
                  />
                  {score}
                  <span className="block text-xs font-normal">{SCORE_NAMES[score - 1]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div>
          <label htmlFor="comment" className="block text-sm font-medium">
            Comment
          </label>
          <p id="comment-hint" className="text-xs text-neutral-600">
            Mention what went well and one thing to work on.
          </p>
          <textarea
            id="comment"
            name="comment"
            rows={5}
            required
            maxLength={MAX_COMMENT_LENGTH}
            aria-describedby="comment-hint"
            defaultValue={state?.values.comment}
            className="mt-2 block w-full rounded-lg border border-neutral-200 px-3 py-2 text-base focus:border-black focus:outline-hidden sm:text-sm"
          />
        </div>
      </div>

      {state?.error && !isPending && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.error}
        </p>
      )}

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-neutral-600">The employee can read this once you save it.</p>
        <button
          type="submit"
          disabled={isPending}
          className="cursor-pointer rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:bg-neutral-500"
        >
          {isPending ? "Saving…" : "Save review"}
        </button>
      </div>
    </form>
  );
}
