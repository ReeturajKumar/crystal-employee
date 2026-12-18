"use server";

import { revalidatePath } from "next/cache";
import { formatMonth, getCurrentMonth } from "@/lib/months";
import {
  type ReviewCheck,
  type VoiceDraft,
  checkReviewWithAi,
  draftReviewFromVoice,
} from "@/lib/review-ai";
import { createReview, getEmployeeReviews } from "@/lib/reviews";
import {
  MAX_COMMENT_LENGTH,
  SCORE_FIELDS,
  SCORES,
  type ScoreKey,
  type Scores,
} from "@/lib/scores";
import { requireUser } from "@/lib/session";
import { EMPLOYEES } from "@/lib/users";

export type ReviewFormState = {
  error: string;
  values: Record<ScoreKey, number> & { comment: string };
} | null;

export type CheckResult = { check: ReviewCheck } | { error: string };

/** AI check of a draft before saving. Only advises: nothing is saved or changed. */
export async function checkReview(
  employeeId: string,
  draft: Scores & { comment: string },
): Promise<CheckResult> {
  await requireUser("manager");

  const comment = String(draft.comment ?? "").trim();
  const scores = SCORE_FIELDS.map(({ key }) => Number(draft[key]));
  if (!EMPLOYEES.some((employee) => employee.id === employeeId)) {
    return { error: "This employee doesn't exist." };
  }
  if (!scores.every((score) => SCORES.includes(score)) || !comment) {
    return { error: "Choose all three scores and write a comment first." };
  }
  if (comment.length > MAX_COMMENT_LENGTH) {
    return { error: `Keep the comment under ${MAX_COMMENT_LENGTH} characters.` };
  }

  const month = getCurrentMonth();
  const history = (await getEmployeeReviews(employeeId)).filter(
    (review) => review.review_month < month,
  );
  try {
    const [output_quality, attendance, teamwork] = scores;
    return { check: await checkReviewWithAi({ output_quality, attendance, teamwork, comment }, history) };
  } catch (error) {
    console.error("AI review check failed:", error);
    return { error: "The AI check isn't available right now. You can still save the review." };
  }
}

// Under the 1 MB Server Action limit, with room for the form's own overhead.
const MAX_AUDIO_BYTES = 900_000;

export type VoiceResult = { draft: VoiceDraft } | { error: string };

/** Turns a recording into a draft for the form. Nothing is saved: the manager checks it first. */
export async function draftFromVoice(formData: FormData): Promise<VoiceResult> {
  await requireUser("manager");

  const audio = formData.get("audio");
  if (!(audio instanceof Blob) || !audio.type.startsWith("audio/") || audio.size === 0) {
    return { error: "The recording didn't come through. Please try again." };
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return { error: "The recording is too long. Keep it under a minute and a half." };
  }

  try {
    const { comment, ...scores } = await draftReviewFromVoice(audio);
    // Keep only valid scores: a bad one is left for the manager to pick.
    const draft: VoiceDraft = { comment: String(comment ?? "").trim().slice(0, MAX_COMMENT_LENGTH) };
    for (const { key } of SCORE_FIELDS) {
      if (SCORES.includes(Number(scores[key]))) draft[key] = Number(scores[key]);
    }
    if (!draft.comment && SCORE_FIELDS.every(({ key }) => draft[key] === undefined)) {
      return { error: "Nothing about the review was heard. Speak a little closer to the mic." };
    }
    return { draft };
  } catch (error) {
    console.error("Voice draft failed:", error);
    return { error: "The voice draft isn't available right now. You can fill in the form by hand." };
  }
}

export async function submitReview(
  employeeId: string,
  month: string,
  _previousState: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const manager = await requireUser("manager");

  const values = {
    output_quality: Number(formData.get("output_quality")),
    attendance: Number(formData.get("attendance")),
    teamwork: Number(formData.get("teamwork")),
    comment: String(formData.get("comment") ?? "").replaceAll("\r\n", "\n").trim(),
  };
  const fail = (error: string) => ({ error, values });

  if (!EMPLOYEES.some((employee) => employee.id === employeeId)) {
    return fail("This employee doesn't exist.");
  }
  // Stops a form left open overnight from saving under the wrong month.
  if (month !== getCurrentMonth()) {
    return fail("A new month has started. Copy your comment, then reload the page.");
  }

  const { comment, ...scores } = values;
  if (!Object.values(scores).every((score) => SCORES.includes(score))) {
    return fail("Choose a score from 1 to 5 for all three areas.");
  }
  if (!comment) return fail("Write a comment before saving.");
  if (comment.length > MAX_COMMENT_LENGTH) {
    return fail(`Keep the comment under ${MAX_COMMENT_LENGTH} characters.`);
  }

  const result = await createReview({
    ...values,
    employee_id: employeeId,
    reviewer_id: manager.id,
    review_month: month,
  });
  if (result === "duplicate") {
    return fail(`The ${formatMonth(month)} review was already saved. Reload to see it.`);
  }
  if (result === "failed") {
    return fail("The review wasn't saved. Please try again.");
  }

  revalidatePath("/manager", "layout");
  return null;
}
