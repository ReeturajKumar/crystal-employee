/** Groups for an average score, highest first. */
export const LEVELS = [
  { label: "Strong", range: "4.5 and up", from: 4.5, block: "fill-black", dot: "bg-black", tile: "bg-black text-white" },
  { label: "Steady", range: "3.5 to 4.4", from: 3.5, block: "fill-neutral-400", dot: "bg-neutral-400", tile: "bg-neutral-400 text-black" },
  { label: "Needs support", range: "below 3.5", from: 0, block: "fill-neutral-200", dot: "bg-neutral-200", tile: "bg-neutral-200 text-black" },
];

export function getLevel(average: number) {
  return LEVELS.find((level) => average >= level.from)!;
}
