import { SCORES } from "@/lib/scores";

/** A score as a number plus five segments. */
export function ScoreBar({ score }: { score: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="text-sm font-semibold tabular-nums">{score}</span>
      <span aria-hidden className="flex gap-0.5">
        {SCORES.map((step) => (
          <span
            key={step}
            className={`h-1.5 w-3 rounded-full ${step <= score ? "bg-black" : "bg-neutral-200"}`}
          />
        ))}
      </span>
    </span>
  );
}
