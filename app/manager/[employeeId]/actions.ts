"use server";

import { revalidatePath } from "next/cache";
import { formatMonth, getCurrentMonth } from "@/lib/months";
import { createReview } from "@/lib/reviews";
import { MAX_COMMENT_LENGTH, SCORES, type ScoreKey } from "@/lib/scores";
import { requireUser } from "@/lib/session";
import { EMPLOYEES } from "@/lib/users";

export type ReviewFormState = {
  error: string;
  values: Record<ScoreKey, number> & { comment: string };
} | null;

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
