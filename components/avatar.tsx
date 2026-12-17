const SIZES = {
  tiny: "size-6 rounded-full text-xs tracking-tighter",
  small: "size-8 rounded-full text-xs",
  square: "size-9 rounded-lg text-xs",
  large: "size-12 rounded-full text-base",
};

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

/** Initials on a coloured shape. Decorative, because the full name is always next to it. */
export function Avatar({ name, size = "small" }: { name: string; size?: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center bg-neutral-200 font-semibold text-neutral-800 ${SIZES[size]}`}
    >
      {getInitials(name)}
    </span>
  );
}
