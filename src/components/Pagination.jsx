import { ChevronLeft, ChevronRight } from "lucide-react";

export const DEFAULT_PAGE_SIZE = 10;

export default function Pagination({
  page,
  totalItems,
  pageSize = DEFAULT_PAGE_SIZE,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
    return Array.from(pages)
      .filter((p) => p >= 1 && p <= totalPages)
      .sort((a, b) => a - b);
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate">
      <p>
        Showing <span className="font-medium text-ink">{startItem}</span>&ndash;
        <span className="font-medium text-ink">{endItem}</span> of{" "}
        <span className="font-medium text-ink">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className="focus-ring inline-flex items-center gap-1 rounded border border-ink/15 bg-white px-2.5 py-1.5 font-medium text-ink-soft hover:border-ink/35 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={14} />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {visiblePages.map((p, idx) => {
          const prev = visiblePages[idx - 1];
          const showEllipsis = prev && p - prev > 1;
          return (
            <span key={p} className="inline-flex items-center gap-1">
              {showEllipsis && <span className="px-1 text-slate">&hellip;</span>}
              <button
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === currentPage ? "page" : undefined}
                className={`focus-ring min-w-[30px] rounded border px-2 py-1.5 text-center font-medium transition-colors ${
                  p === currentPage
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/15 bg-white text-ink-soft hover:border-ink/35"
                }`}
              >
                {p}
              </button>
            </span>
          );
        })}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className="focus-ring inline-flex items-center gap-1 rounded border border-ink/15 bg-white px-2.5 py-1.5 font-medium text-ink-soft hover:border-ink/35 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
