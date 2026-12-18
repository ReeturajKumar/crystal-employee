"use client";

import { type ReactNode, type RefObject, useId, useLayoutEffect } from "react";
import { Icon } from "@/components/icon";

type DrawerProps = {
  ref: RefObject<HTMLDialogElement | null>;
  title: ReactNode;
  subtitle?: ReactNode;
  closeLabel: string;
  footer?: ReactNode;
  children: ReactNode;
};

/** A panel that slides in from the right. Open it with `ref.current.showModal()`. Esc or a click outside closes it. */
export function Drawer({ ref, title, subtitle, closeLabel, footer, children }: DrawerProps) {
  const titleId = useId();

  // Next.js keeps visited pages mounted but hidden, and an open modal there would block the new page.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, [ref]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClick={(event) => {
        // The panel's content covers it fully, so a click on the dialog itself is outside.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="ml-auto h-dvh max-h-none w-full max-w-md translate-x-full bg-white text-neutral-950 shadow-xl transition-all transition-discrete duration-300 ease-out backdrop:bg-black/0 backdrop:transition-all backdrop:transition-discrete backdrop:duration-300 open:translate-x-0 open:backdrop:bg-black/40 starting:open:translate-x-full starting:open:backdrop:bg-black/0"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-neutral-200 px-5 py-3">
          <div>
            <h2 id={titleId} className="font-medium">
              {title}
            </h2>
            {subtitle && <p className="text-sm text-neutral-600">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => ref.current?.close()}
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <Icon name="close" className="size-4.5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-2 pb-6">{children}</div>
        {footer && <div className="border-t border-neutral-200 px-5 py-3">{footer}</div>}
      </div>
    </dialog>
  );
}
