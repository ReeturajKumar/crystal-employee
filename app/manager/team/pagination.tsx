type PaginationProps = {
  page: number;
  pageCount: number;
  /** How many rows come before this page. */
  start: number;
  shown: number;
  total: number;
  onChange: (page: number) => void;
};

const buttonClasses =
  "h-8 min-w-8 cursor-pointer rounded-lg border border-neutral-200 px-2.5 text-sm tabular-nums hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-default disabled:text-neutral-400 disabled:hover:bg-transparent aria-[current=page]:border-black aria-[current=page]:bg-black aria-[current=page]:text-white";

export function Pagination({ page, pageCount, start, shown, total, onChange }: PaginationProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 px-3 py-2">
      <p aria-live="polite" className="text-sm text-neutral-600 tabular-nums">
        Showing {start + 1}–{start + shown} of {total}
      </p>
      <nav aria-label="Pages" className="flex gap-1">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          className={buttonClasses}
        >
          Previous
        </button>
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            type="button"
            aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onChange(number)}
            className={buttonClasses}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          disabled={page === pageCount}
          onClick={() => onChange(page + 1)}
          className={buttonClasses}
        >
          Next
        </button>
      </nav>
    </div>
  );
}
