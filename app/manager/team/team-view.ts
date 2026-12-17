import { getLevel } from "@/lib/levels";
import { SCORE_FIELDS } from "@/lib/scores";
import type { TeamMember } from "@/lib/team";

export const PAGE_SIZE = 20;

export const STATUSES = [
  { value: "", label: "All", matches: () => true },
  { value: "to-review", label: "To review", matches: (member: TeamMember) => !member.isDone },
  { value: "done", label: "Done", matches: (member: TeamMember) => member.isDone },
];

type SortOption = {
  value: string;
  label: string;
  compare: (a: TeamMember, b: TeamMember) => number;
};

export const SORTS: SortOption[] = [
  {
    value: "",
    label: "To review first",
    compare: (a, b) => Number(a.isDone) - Number(b.isDone),
  },
  {
    value: "highest",
    label: "Highest average",
    compare: (a, b) => (b.latest?.average ?? 0) - (a.latest?.average ?? 0),
  },
  {
    value: "lowest",
    label: "Lowest average",
    compare: byLowest((member) => member.latest?.average),
  },
  ...SCORE_FIELDS.map((field) => ({
    value: field.key,
    label: `Lowest ${field.label.toLowerCase()}`,
    compare: byLowest((member) => member.latest?.scores[field.key]),
  })),
];

/** People without a review have no score, so they go last. */
function byLowest(getScore: (member: TeamMember) => number | undefined) {
  return (a: TeamMember, b: TeamMember) => (getScore(a) ?? 6) - (getScore(b) ?? 6);
}

/** Applies the filters, sorting and page from the URL. Unknown values fall back to defaults. */
export function getTeamView(members: TeamMember[], params: URLSearchParams) {
  const search = params.get("q") ?? "";
  const status = STATUSES.find(({ value }) => value === params.get("show")) ?? STATUSES[0];
  const sort = SORTS.find(({ value }) => value === params.get("sort")) ?? SORTS[0];
  const level = params.get("level") ?? "";

  const query = search.trim().toLowerCase();
  const matches = members
    .filter(status.matches)
    .filter(({ latest }) => !level || (latest && getLevel(latest.average).label === level))
    .filter(({ name }) => name.toLowerCase().includes(query))
    .sort(sort.compare);

  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const requestedPage = Math.trunc(Number(params.get("page"))) || 1;
  const page = Math.min(Math.max(requestedPage, 1), pageCount);
  const start = (page - 1) * PAGE_SIZE;

  return {
    search,
    status,
    sort,
    level,
    page,
    pageCount,
    start,
    total: matches.length,
    rows: matches.slice(start, start + PAGE_SIZE),
  };
}
