"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Pagination } from "@/app/manager/team/pagination";
import { TeamTable } from "@/app/manager/team/team-table";
import { getTeamView, SORTS, STATUSES } from "@/app/manager/team/team-view";
import { Icon } from "@/components/icon";
import { Select } from "@/components/select";
import { LEVELS } from "@/lib/levels";
import { formatMonth } from "@/lib/months";
import type { TeamMember } from "@/lib/team";

/** The URL holds the filters, so views can be linked to and the back button works. */
function getUrl(changes: Record<string, string>) {
  const params = new URLSearchParams(window.location.search);
  for (const [name, value] of Object.entries(changes)) {
    if (value) params.set(name, value);
    else params.delete(name);
  }
  return `${window.location.pathname}?${params}`;
}

/** Any filter change goes back to the first page. */
function setFilter(name: string, value: string) {
  window.history.pushState(null, "", getUrl({ [name]: value, page: "" }));
}

export function TeamList({ month, members }: { month: string; members: TeamMember[] }) {
  const view = getTeamView(members, useSearchParams());
  const topRef = useRef<HTMLDivElement>(null);

  function goToPage(page: number) {
    window.history.pushState(null, "", getUrl({ page: page > 1 ? String(page) : "" }));
    topRef.current?.scrollIntoView();
  }

  return (
    <>
      <div
        ref={topRef}
        className="flex scroll-mt-18 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between"
      >
        <div className="shrink-0">
          <h1 className="text-lg font-medium tracking-tight">Employees</h1>
          <p className="text-sm text-neutral-600">Monthly check-ins for {formatMonth(month)}</p>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:flex-nowrap">
          <div
            role="group"
            aria-label="Review status"
            className="col-span-2 flex h-9 shrink-0 rounded-lg bg-neutral-100 p-0.5"
          >
            {STATUSES.map((status) => (
              <button
                key={status.label}
                type="button"
                aria-pressed={status === view.status}
                onClick={() => setFilter("show", status.value)}
                className="flex-1 cursor-pointer rounded-md px-2.5 text-sm whitespace-nowrap text-neutral-600 hover:text-black focus-visible:outline-2 focus-visible:outline-black aria-pressed:bg-white aria-pressed:font-medium aria-pressed:text-black aria-pressed:shadow-xs"
              >
                {status.label}{" "}
                <span className="font-normal tabular-nums">
                  {members.filter(status.matches).length}
                </span>
              </button>
            ))}
          </div>
          <Select
            aria-label="Performance level"
            value={view.level}
            onChange={(event) => setFilter("level", event.target.value)}
          >
            <option value="">All levels</option>
            {LEVELS.map(({ label }) => (
              <option key={label}>{label}</option>
            ))}
          </Select>
          <Select
            aria-label="Sort by"
            value={view.sort.value}
            onChange={(event) => setFilter("sort", event.target.value)}
          >
            {SORTS.map((sort) => (
              <option key={sort.label} value={sort.value}>
                {sort.label}
              </option>
            ))}
          </Select>
          <SearchBox search={view.search} />
        </div>
      </div>

      <section
        aria-label="Employee list"
        className="@container mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-white"
      >
        {view.total === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-neutral-600">
            <p>No employees match these filters.</p>
            <button
              type="button"
              onClick={() => window.history.pushState(null, "", window.location.pathname)}
              className="mt-3 cursor-pointer rounded-lg border border-neutral-200 px-3 py-1.5 font-medium text-black hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-black"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <TeamTable members={view.rows} />
            <Pagination
              page={view.page}
              pageCount={view.pageCount}
              start={view.start}
              shown={view.rows.length}
              total={view.total}
              onChange={goToPage}
            />
          </>
        )}
      </section>
    </>
  );
}

function SearchBox({ search }: { search: string }) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Follow changes made elsewhere (sidebar search, back button) without disturbing typing.
  useEffect(() => {
    const input = inputRef.current;
    if (input && input !== document.activeElement) input.value = search;
  }, [search]);

  return (
    <div className="col-span-2 flex h-9 min-w-0 items-center gap-2 rounded-lg border border-neutral-200 px-2.5 focus-within:border-black sm:w-48 sm:flex-auto xl:flex-initial">
      <Icon name="search" className="size-4 text-neutral-600" />
      <input
        ref={inputRef}
        type="search"
        aria-label="Search by name"
        placeholder="Search by name"
        defaultValue={search}
        onChange={(event) =>
          window.history.replaceState(null, "", getUrl({ q: event.target.value, page: "" }))
        }
        className="min-w-0 flex-1 text-base placeholder:text-neutral-500 focus:outline-hidden sm:text-sm"
      />
    </div>
  );
}
