import type { ReactNode } from "react";
import { ScoreChange } from "@/components/score-change";

type ChartCardProps = {
  label: string;
  value: string;
  note: string;
  /** When both are given, shows the change between them next to the value. */
  change?: { current: number; previous?: number };
  title: string;
  description: string;
  children: ReactNode;
};

/** A framed figure and chart, with a title and description underneath. */
export function ChartCard({
  label,
  value,
  note,
  change,
  title,
  description,
  children,
}: ChartCardProps) {
  return (
    <section className="flex flex-col rounded-xl border border-neutral-200 p-3">
      <div className="flex flex-1 flex-col rounded-lg border border-neutral-200 p-2.5">
        <p className="text-xs text-neutral-600">{label}</p>
        <p className="mt-0.5 flex items-baseline gap-1.5">
          <span className="text-xl font-medium tracking-tight">{value}</span>
          {change && <ScoreChange {...change} />}
        </p>
        <p className="text-xs text-neutral-600">{note}</p>
        <div className="mt-auto pt-2">{children}</div>
      </div>
      <h3 className="mt-1.5 text-sm font-medium">{title}</h3>
      <p className="text-xs text-neutral-600">{description}</p>
    </section>
  );
}
