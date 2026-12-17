"use client";

import { LoadError } from "@/components/load-error";

/** Covers errors in layouts too, such as the manager sidebar failing to load. */
export default function RootError({ retry }: { retry: () => void }) {
  return (
    <main className="p-6 sm:p-10">
      <LoadError retry={retry} />
    </main>
  );
}
