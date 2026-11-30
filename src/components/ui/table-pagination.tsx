"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Windowed page list with ellipsis, e.g. [1, "…", 4, 5, 6, "…", 16]. */
function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) out.push("…");
    out.push(p);
    prev = p;
  }
  return out;
}

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Number of items actually shown on the current page (first item index, last item index). */
  start: number;
  end: number;
  total: number;
  /** Plural item label used in the summary, e.g. "activities". */
  itemLabel: string;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  pageSizes?: number[];
}

/** Shared table pagination footer — summary, windowed page numbers, per-page select. */
export function TablePagination({
  currentPage,
  totalPages,
  onPageChange,
  start,
  end,
  total,
  itemLabel,
  pageSize,
  onPageSizeChange,
  pageSizes = [10, 25, 50],
}: TablePaginationProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-gray-400" aria-live="polite">
        Showing {start}–{end} of {total} {itemLabel}
      </p>
      <div className="flex items-center justify-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft aria-hidden className="h-4 w-4" />
        </button>
        {pageList(currentPage, totalPages).map((item, index) =>
          item === "…" ? (
            <span key={`ellipsis-${index}`} className="px-1.5 text-xs text-gray-400">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-label={`Page ${item}`}
              aria-current={item === currentPage ? "page" : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium",
                item === currentPage ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"
              )}
            >
              {item}
            </button>
          )
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight aria-hidden className="h-4 w-4" />
        </button>
      </div>
      <Select
        aria-label="Rows per page"
        value={String(pageSize)}
        onChange={(event) => onPageSizeChange(Number(event.target.value))}
        options={pageSizes.map((size) => ({ value: String(size), label: `${size} / page` }))}
        className="sm:w-28"
      />
    </div>
  );
}
