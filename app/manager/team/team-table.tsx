import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { ScoreBar } from "@/components/score-bar";
import { ScoreChange } from "@/components/score-change";
import { formatMonth, formatShortMonth } from "@/lib/months";
import { SCORE_FIELDS } from "@/lib/scores";
import type { TeamMember } from "@/lib/team";

/** Adapts to the width of its container, so it needs an `@container` parent. */
export function TeamTable({ members }: { members: TeamMember[] }) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="sr-only text-xs text-neutral-600 @2xl:not-sr-only @2xl:table-header-group">
        <tr className="border-b border-neutral-200 bg-neutral-50">
          <th className="py-2 pl-3 font-medium">Employee</th>
          <th className="hidden py-2 font-medium @3xl:table-cell">Last review</th>
          {SCORE_FIELDS.map((field) => (
            <th key={field.key} className="py-2 font-medium">
              {field.label}
            </th>
          ))}
          <th className="py-2 font-medium">Average</th>
          <th className="py-2 pr-3">
            <span className="sr-only">Status</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-200">
        {members.map((member) => (
          <TeamRow key={member.id} member={member} />
        ))}
      </tbody>
    </table>
  );
}

function TeamRow({ member }: { member: TeamMember }) {
  const { latest } = member;

  return (
    <tr className="relative hover:bg-neutral-50">
      <td className="py-2 pl-3">
        <div className="flex items-center gap-3">
          <Avatar name={member.name} />
          <div>
            {/* The link covers the whole row. */}
            <Link
              href={`/manager/${member.id}`}
              className="font-medium after:absolute after:inset-0 focus-visible:outline-hidden focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-black"
            >
              {member.name}
            </Link>
            <p className="hidden text-xs text-neutral-600 @4xl:block">{member.email}</p>
            <p className="text-xs text-neutral-600 @2xl:hidden">
              {latest
                ? `${latest.average.toFixed(1)} average · ${formatShortMonth(latest.month)} ${latest.month.slice(0, 4)}`
                : "No reviews yet"}
            </p>
          </div>
        </div>
      </td>
      <td className="hidden py-2 whitespace-nowrap text-neutral-600 @3xl:table-cell">
        {latest ? formatMonth(latest.month) : "None yet"}
      </td>
      {SCORE_FIELDS.map((field) => (
        <td key={field.key} className="hidden py-2 @2xl:table-cell">
          {latest ? <ScoreBar score={latest.scores[field.key]} /> : "–"}
        </td>
      ))}
      <td className="hidden py-2 @2xl:table-cell">
        {latest ? (
          <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
            <span className="font-semibold tabular-nums">{latest.average.toFixed(1)}</span>
            <ScoreChange current={latest.average} previous={member.previousAverage} />
          </span>
        ) : (
          "–"
        )}
      </td>
      <td className="py-2 pr-3 text-right">
        <span
          className={`inline-block rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
            member.isDone ? "bg-neutral-100 text-neutral-700" : "bg-black text-white"
          }`}
        >
          {member.isDone ? "✓ Done" : "Review"}
        </span>
      </td>
    </tr>
  );
}
