"use client";

import Form from "next/form";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/icon";

/** Searches the team by name. Ctrl+K or ⌘K jumps to it. */
export function SidebarSearch() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function focusOnShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", focusOnShortcut);
    return () => window.removeEventListener("keydown", focusOnShortcut);
  }, []);

  return (
    <Form
      action="/manager/team"
      onSubmit={(event) => {
        // The Employees page shows the search in its own box, so empty this one once it is sent.
        const form = event.currentTarget;
        setTimeout(() => form.reset());
      }}
      className="mt-3 hidden items-center gap-2 rounded-lg border border-neutral-200 px-2.5 text-sm focus-within:bg-neutral-100 lg:flex"
    >
      <Icon name="search" className="size-4 text-neutral-600" />
      <input
        ref={inputRef}
        name="q"
        type="search"
        aria-label="Search employees"
        placeholder="Search"
        className="min-w-0 flex-1 py-1.5 placeholder:text-neutral-500 focus:outline-hidden"
      />
      <kbd className="font-sans text-xs text-neutral-500">Ctrl K</kbd>
    </Form>
  );
}
