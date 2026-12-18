"use client";

import { type ReactNode, useRef } from "react";
import { Drawer } from "@/components/drawer";
import { Icon } from "@/components/icon";

type HistoryDrawerProps = { name: string; count: number; children: ReactNode };

/** A button that slides the review history in from the right. */
export function HistoryDrawer({ name, count, children }: HistoryDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reviews = `${count} ${count === 1 ? "review" : "reviews"}`;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Review history, ${reviews}`}
        onClick={() => dialogRef.current?.showModal()}
        className="flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-2.5 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        <Icon name="clock" className="size-4" />
        <span className="hidden sm:inline">Review history</span>
        <span className="font-normal text-neutral-600 tabular-nums">{count}</span>
      </button>

      <Drawer
        ref={dialogRef}
        title="Review history"
        subtitle={`${name} · ${reviews}`}
        closeLabel="Close review history"
      >
        {children}
      </Drawer>
    </>
  );
}
