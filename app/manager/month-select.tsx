"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Select } from "@/components/select";
import { formatMonth } from "@/lib/months";

/** Chooses which month the dashboard figures show. */
export function MonthSelect({ months, selected }: { months: string[]; selected: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Select
      aria-label="Month"
      value={selected}
      disabled={isPending}
      onChange={(event) => {
        const month = event.target.value;
        startTransition(() => router.push(`/manager?month=${month}`));
      }}
    >
      {months.map((month) => (
        <option key={month} value={month}>
          {formatMonth(month)}
        </option>
      ))}
    </Select>
  );
}
