"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { VoiceReview } from "@/app/manager/[employeeId]/voice-review";
import type { ReviewCheck, VoiceDraft } from "@/lib/review-ai";
import {
  type CheckResult,
  checkReview,
  submitReview,
} from "@/app/manager/[employeeId]/actions";
import { Icon } from "@/components/icon";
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
  const formRef = useRef<HTMLFormElement>(null);
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [isChecking, startCheck] = useTransition();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const isBusy = isPending || isChecking || isRecording;

  function applyDraft(draft: VoiceDraft) {
    const form = formRef.current!;
    for (const { key } of SCORE_FIELDS) {
      const value = draft[key];
      if (value) (form.elements.namedItem(key) as RadioNodeList).value = String(value);
    }
    if (draft.comment) form.querySelector("textarea")!.value = draft.comment;
    setCheck(null);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (check) dialog?.showModal();
    // Next.js keeps visited pages mounted but hidden, and an open modal there would block the new page.
    return () => dialog?.close();
  }, [check]);

  function runCheck() {
    const data = new FormData(formRef.current!);
    const draft = {
      output_quality: Number(data.get("output_quality")),
      attendance: Number(data.get("attendance")),
      teamwork: Number(data.get("teamwork")),
      comment: String(data.get("comment") ?? ""),
    };
    startCheck(async () => {
      try {
        setCheck(await checkReview(employeeId, draft));
      } catch {
        // The request itself failed: offline, or the server restarted mid-check.
        setCheck({ error: "Couldn't reach the server. Check your connection and try again." });
      }
    });
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      // A result about an older draft would mislead, so any edit clears it.
      onChange={() => setCheck(null)}
      className="@container mt-3"
    >
      <div className="space-y-3">
        <VoiceReview onDraft={applyDraft} onBusyChange={setIsRecording} />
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
                  <span className="sr-only text-xs font-normal @sm:not-sr-only @sm:block">
                    {SCORE_NAMES[score - 1]}
                  </span>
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

      <dialog
        ref={dialogRef}
        aria-labelledby="ai-check-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl bg-white text-neutral-950 shadow-xl backdrop:bg-black/40"
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-black text-white">
              <Icon name="sparkle" className="size-4.5" />
            </span>
            <div>
              <h2 id="ai-check-title" className="font-medium">
                AI review check
              </h2>
              <p className="text-xs text-neutral-600">Suggestions only. You decide what to change.</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <Icon name="close" className="size-4.5" />
          </button>
        </div>

        <div className="max-h-[60dvh] overflow-y-auto overscroll-contain px-5 py-4">
          {check &&
            ("error" in check ? (
              <p className="flex items-start gap-3 py-2 text-sm text-neutral-800">
                <Icon name="close" className="mt-0.5 size-4 text-neutral-500" />
                {check.error}
              </p>
            ) : (
              <AiCheckResult check={check.check} />
            ))}
        </div>

        <div className="flex justify-end gap-2 border-t border-neutral-200 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              formRef.current?.querySelector("textarea")?.focus();
            }}
            className="cursor-pointer rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            Edit comment
          </button>
          {check && "check" in check && (
            <button
              type="button"
              onClick={() => {
                dialogRef.current?.close();
                formRef.current?.requestSubmit();
              }}
              className="cursor-pointer rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Save as it is
            </button>
          )}
        </div>
      </dialog>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-neutral-600">The employee can read this once you save it.</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={runCheck}
            disabled={isBusy}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60"
          >
            <Icon name="sparkle" className="size-4" />
            {isChecking ? "Checking…" : "Check with AI"}
          </button>
          <button
            type="submit"
            disabled={isBusy}
            className="cursor-pointer rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:bg-neutral-400"
          >
            {isPending ? "Saving…" : "Save review"}
          </button>
        </div>
      </div>
    </form>
  );
}

const STATUS = {
  addressed: { label: "Addressed", className: "bg-black text-white" },
  partly: { label: "Partly", className: "bg-neutral-300 text-neutral-900" },
  open: { label: "Still open", className: "border border-neutral-300 text-neutral-700" },
};

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="flex items-center gap-2 text-xs font-medium tracking-wide text-neutral-500 uppercase">
        {title}
        <span className="rounded-full bg-neutral-100 px-1.5 text-neutral-700 tabular-nums">{count}</span>
      </h3>
      <ul className="mt-2 space-y-2 text-sm">{children}</ul>
    </section>
  );
}

/** What the AI found. Advice only: the manager decides what to change. */
function AiCheckResult({ check }: { check: ReviewCheck }) {
  const { mismatches, questions, commitments } = check;
  if (!mismatches.length && !questions.length && !commitments.length) {
    return (
      <p className="flex items-center gap-2 py-4 text-sm">
        <Icon name="check" className="size-5" />
        No issues found. The scores and comment agree.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {mismatches.length > 0 && (
        <Section title="Score and comment don't match" count={mismatches.length}>
          {mismatches.map(({ area, message }) => (
            <li key={area + message} className="rounded-lg border border-neutral-200 border-l-black border-l-2 px-3 py-2">
              <p className="font-medium">{area}</p>
              <p className="text-neutral-700">{message}</p>
            </li>
          ))}
        </Section>
      )}

      {questions.length > 0 && (
        <Section title="Make it more specific" count={questions.length}>
          {questions.map((question) => (
            <li key={question} className="rounded-lg bg-neutral-50 px-3 py-2 text-neutral-800">
              {question}
            </li>
          ))}
        </Section>
      )}

      {commitments.length > 0 && (
        <Section title="Earlier commitments" count={commitments.length}>
          {commitments.map(({ commitment, month, status, note }) => (
            <li key={commitment + month} className="rounded-lg border border-neutral-200 px-3 py-2">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium">{commitment}</p>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[status].className}`}>
                  {STATUS[status].label}
                </span>
              </div>
              <p className="mt-1 text-neutral-700">{note}</p>
              <p className="mt-1 text-xs text-neutral-500">From {month}</p>
            </li>
          ))}
        </Section>
      )}
    </div>
  );
}
