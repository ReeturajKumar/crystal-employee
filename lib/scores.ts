export const SCORE_FIELDS = [
  { key: "output_quality", label: "Output quality" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
] as const;

export type ScoreKey = (typeof SCORE_FIELDS)[number]["key"];
export type Scores = Record<ScoreKey, number>;

export const SCORES = [1, 2, 3, 4, 5];
export const SCORE_NAMES = ["Poor", "Weak", "Okay", "Good", "Excellent"];

export const MAX_COMMENT_LENGTH = 2000;

/** Mean of the three scores, rounded to one decimal so changes match what is shown. */
export function getAverage(scores: Scores) {
  const total = SCORE_FIELDS.reduce((sum, field) => sum + scores[field.key], 0);
  return Math.round((total / SCORE_FIELDS.length) * 10) / 10;
}
