"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ReviewForm } from "@/app/manager/[employeeId]/review-form";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import type { TeamMember } from "@/lib/team";

type WriteReviewDialogProps = { month: string; pending: TeamMember[] };

/** "Write review" button: a modal listing who is still due; pick one to get the form. */
export function WriteReviewDialog({ month, pending }: WriteReviewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [employeeId, setEmployeeId] = useState("");
  const [query, setQuery] = useState("");
  const employee = pending.find(({ id }) => id === employeeId);
  const matches = pending.filter(({ name }) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  // Next.js keeps visited pages mounted but hidden, and an open modal there would block the new page.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  // Once saved, the page refreshes without this person in `pending`: that's the cue to close.
  // The stale ID can stay: with no matching person, the list shows again next time.
  useEffect(() => {
    if (employeeId && !employee) dialogRef.current?.close();
  }, [employeeId, employee]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-black px-4 text-sm whitespace-nowrap font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        <Icon name="plus" className="hidden size-4 min-[360px]:block" />
        Write review
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="write-review-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-xl bg-white text-neutral-950 shadow-xl backdrop:bg-black/40"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-neutral-200 px-4 py-3 sm:px-5">
          <h2 id="write-review-title" className="font-medium">
            Write review
          </h2>
          {!employee && (
            <div className="order-last flex h-9 basis-full items-center sm:order-none sm:ml-auto sm:basis-56 gap-2 rounded-lg border border-neutral-200 px-2.5">
              <Icon name="search" className="size-4 text-neutral-600" />
              <input
                type="search"
                aria-label="Search employees"
                placeholder="Search by name"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-w-0 flex-1 text-base placeholder:text-neutral-500 focus:outline-hidden sm:text-sm"
              />
            </div>
          )}
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <Icon name="close" className="size-4.5" />
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {employee ? (
            <>
              <div className="flex items-center gap-3">
                <Avatar name={employee.name} />
                <p className="mr-auto text-sm font-medium">{employee.name}</p>
                <button
                  type="button"
                  onClick={() => setEmployeeId("")}
                  className="cursor-pointer rounded-lg border border-neutral-200 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  Change
                </button>
              </div>
              <ReviewForm
                key={employee.id}
                employeeId={employee.id}
                month={month}
                lastScores={employee.latest?.scores}
              />
            </>
          ) : (
            <>
              <p className="text-sm font-medium">Choose who to review</p>
              <ul className="mt-2 max-h-96 divide-y divide-neutral-200 overflow-y-auto overscroll-contain rounded-lg border border-neutral-200">
                {matches.length === 0 && (
                  <li className="px-3 py-6 text-center text-sm text-neutral-600">
                    No one matches “{query.trim()}”.
                  </li>
                )}
                {matches.map(({ id, name, latest }) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setEmployeeId(id)}
                      className="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-sm hover:bg-neutral-100 focus-visible:bg-neutral-100 focus-visible:outline-hidden"
                    >
                      <Avatar name={name} />
                      <span className="mr-auto min-w-0 truncate">{name}</span>
                      {latest && (
                        <span className="shrink-0 text-xs whitespace-nowrap text-neutral-600 tabular-nums">
                          <span className="hidden sm:inline">Last average </span>
                          <span className="sm:hidden">Avg </span>
                          {latest.average.toFixed(1)}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
