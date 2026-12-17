import type { ComponentProps } from "react";
import { Icon } from "@/components/icon";

/** Native dropdown with the app's styling. */
export function Select({ children, ...props }: Omit<ComponentProps<"select">, "className">) {
  return (
    <div className="relative shrink-0">
      <select
        {...props}
        className="h-9 w-full cursor-pointer appearance-none rounded-lg border border-neutral-200 bg-white pr-8 pl-3 text-sm hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-50"
      >
        {children}
      </select>
      <Icon
        name="chevronDown"
        className="pointer-events-none absolute inset-y-0 right-2.5 my-auto size-4"
      />
    </div>
  );
}
