"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";

type MobileMenuProps = { name: string; role: string; signOut: ReactNode; children: ReactNode };

/** Phones only: a menu button that slides the sidebar in from the left. */
export function MobileMenu({ name, role, signOut, children }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Close once a link has taken you somewhere, and never leave it open on a hidden page.
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.close();
    return () => dialog?.close();
  }, [pathname, searchParams]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="Open menu"
        onClick={() => dialogRef.current?.showModal()}
        className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        <Icon name="menu" className="size-5" />
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClick={(event) => {
          // A click on the backdrop, or on a link to the page already open.
          if (event.target === event.currentTarget || (event.target as Element).closest("a")) {
            event.currentTarget.close();
          }
        }}
        className="mr-auto h-dvh max-h-none w-full max-w-72 -translate-x-full bg-white text-neutral-950 shadow-xl transition-all transition-discrete duration-300 ease-out backdrop:bg-black/0 backdrop:transition-all backdrop:transition-discrete backdrop:duration-300 open:translate-x-0 open:backdrop:bg-black/40 starting:open:-translate-x-full starting:open:backdrop:bg-black/0"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2">
            <Logo className="mx-1 h-7" />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => dialogRef.current?.close()}
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              <Icon name="close" className="size-4.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain p-3">{children}</div>

          <div className="border-t border-neutral-200 p-3">
            <div className="mb-2 flex items-center gap-3 px-2.5">
              <Avatar name={name} size="square" />
              <div className="min-w-0 text-sm/tight">
                <p className="truncate font-medium">{name}</p>
                <p className="text-neutral-600 capitalize">{role}</p>
              </div>
            </div>
            {signOut}
          </div>
        </div>
      </dialog>
    </div>
  );
}
