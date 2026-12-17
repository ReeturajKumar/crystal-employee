import "server-only";
import type { Scores } from "@/lib/scores";
import { getSupabase } from "@/lib/supabase";

export type Review = Scores & {
  id: number;
  employee_id: string;
  review_month: string;
  comment: string;
};

export type NewReview = Omit<Review, "id"> & { reviewer_id: string };

const REVIEW_COLUMNS =
  "id, employee_id, review_month, output_quality, attendance, teamwork, comment";
const UNIQUE_VIOLATION = "23505";

/** Every employee's reviews, newest first, keyed by employee ID. */
export async function getReviewsByEmployee() {
  // Supabase returns at most 1,000 rows, so newest first keeps the recent ones.
  const { data, error } = await getSupabase()
    .from("reviews")
    .select(REVIEW_COLUMNS)
    .order("review_month", { ascending: false })
    .overrideTypes<Review[], { merge: false }>();
  if (error) throw new Error(`Could not load reviews: ${error.message}`);

  return Map.groupBy(data, (review) => review.employee_id);
}

/** One employee's reviews, newest first. */
export async function getEmployeeReviews(employeeId: string) {
  const { data, error } = await getSupabase()
    .from("reviews")
    .select(REVIEW_COLUMNS)
    .eq("employee_id", employeeId)
    .order("review_month", { ascending: false })
    .overrideTypes<Review[], { merge: false }>();
  if (error) throw new Error(`Could not load reviews: ${error.message}`);

  return data;
}

export async function createReview(review: NewReview) {
  const { error } = await getSupabase().from("reviews").insert(review);
  if (!error) return "created";
  if (error.code === UNIQUE_VIOLATION) return "duplicate";

  console.error("Could not save review:", error.message);
  return "failed";
}
