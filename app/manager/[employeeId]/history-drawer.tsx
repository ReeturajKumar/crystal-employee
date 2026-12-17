"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Icon } from "@/components/icon";

type HistoryDrawerProps = { name: string; count: number; children: ReactNode };

/** A button that slides the review history in from the right. Esc or a click outside closes it. */
export function HistoryDrawer({ name, count, children }: HistoryDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Next.js keeps visited pages mounted but hidden, and an open modal there would block the new page.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Review history, ${count} ${count === 1 ? "review" : "reviews"}`}
        onClick={() => dialogRef.current?.showModal()}
        className="flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-2.5 text-sm font-medium hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        <Icon name="clock" className="size-4" />
        <span className="hidden sm:inline">Review history</span>
        <span className="font-normal text-neutral-600 tabular-nums">{count}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="history-title"
        onClick={(event) => {
          // The panel's content covers it fully, so a click on the dialog itself is outside.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="ml-auto h-dvh max-h-none w-full max-w-md translate-x-full bg-white text-neutral-950 shadow-xl transition-all transition-discrete duration-300 ease-out backdrop:bg-black/0 backdrop:transition-all backdrop:transition-discrete backdrop:duration-300 open:translate-x-0 open:backdrop:bg-black/40 starting:open:translate-x-full starting:open:backdrop:bg-black/0"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-neutral-200 px-5 py-3">
            <div>
              <h2 id="history-title" className="font-medium">
                Review history
              </h2>
              <p className="text-sm text-neutral-600">
                {name} · {count} {count === 1 ? "review" : "reviews"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close review history"
              onClick={() => dialogRef.current?.close()}
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              <Icon name="close" className="size-4.5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-2 pb-6">{children}</div>
        </div>
      </dialog>
    </>
  );
}
