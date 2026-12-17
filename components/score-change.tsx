type ScoreChangeProps = { current: number; previous?: number };

/** Difference from the review before, e.g. "1 ↑". Shows nothing when unchanged. */
export function ScoreChange({ current, previous }: ScoreChangeProps) {
  if (previous === undefined) return null;

  const difference = Math.round(Math.abs(current - previous) * 10) / 10;
  if (difference === 0) return null;

  const isUp = current > previous;
  return (
    <span className="text-xs font-medium whitespace-nowrap text-neutral-600 tabular-nums">
      <span aria-hidden>
        {difference} {isUp ? "↑" : "↓"}
      </span>
      <span className="sr-only">
        {isUp ? "up" : "down"} {difference} from the previous review
      </span>
    </span>
  );
}
