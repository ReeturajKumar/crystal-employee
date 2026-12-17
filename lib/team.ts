import "server-only";
import { cache } from "react";
import { getCurrentMonth } from "@/lib/months";
import { getReviewsByEmployee, type Review } from "@/lib/reviews";
import { getAverage, SCORE_FIELDS, type ScoreKey, type Scores } from "@/lib/scores";
import { EMPLOYEES } from "@/lib/users";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  isDone: boolean;
  latest?: { month: string; scores: Scores; average: number };
  previousAverage?: number;
};

/** The team with everyone's latest scores. Cached per request: the sidebar and pages share it. */
export const getTeam = cache(async () => {
  const month = getCurrentMonth();
  const reviewsByEmployee = await getReviewsByEmployee();

  const members = EMPLOYEES.map(({ id, name, email }): TeamMember => {
    const [latest, previous] = reviewsByEmployee.get(id) ?? [];
    return {
      id,
      name,
      email,
      isDone: latest?.review_month === month,
      latest: latest && {
        month: latest.review_month,
        scores: {
          output_quality: latest.output_quality,
          attendance: latest.attendance,
          teamwork: latest.teamwork,
        },
        average: getAverage(latest),
      },
      previousAverage: previous && getAverage(previous),
    };
  });

  return { month, members, reviews: [...reviewsByEmployee.values()].flat() };
});

export function hasDropped({ latest, previousAverage }: TeamMember) {
  return !!latest && previousAverage !== undefined && latest.average < previousAverage;
}

export type MonthFigures = {
  month: string;
  average: number;
  areas: Record<ScoreKey, number>;
  reviews: Review[];
};

/** Team averages for every month that has reviews, oldest first. */
export function getMonthlyFigures(reviews: Review[]): MonthFigures[] {
  return [...Map.groupBy(reviews, (review) => review.review_month)]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, monthReviews]) => ({
      month,
      average: mean(monthReviews.map(getAverage)),
      areas: Object.fromEntries(
        SCORE_FIELDS.map(({ key }) => [key, mean(monthReviews.map((review) => review[key]))]),
      ) as Record<ScoreKey, number>,
      reviews: monthReviews,
    }));
}

function mean(values: number[]) {
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}
