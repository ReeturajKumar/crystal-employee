"use client";

export function LoadError({ retry }: { retry: () => void }) {
  return (
    <div role="alert">
      <h1 className="text-xl font-semibold tracking-tight">Reviews didn&apos;t load</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Something went wrong on our side. Please try again.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-4 cursor-pointer rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        Try again
      </button>
    </div>
  );
}
