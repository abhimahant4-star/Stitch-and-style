"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, totalPages, total, pageSize, onChange }: { page: number; totalPages: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-ivory-300 px-4 py-3 text-sm text-charcoal-500 sm:flex-row">
      <p>
        Showing <span className="font-medium text-charcoal-900">{from}</span>–<span className="font-medium text-charcoal-900">{to}</span> of{" "}
        <span className="font-medium text-charcoal-900">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="grid size-9 place-items-center rounded-full border border-ivory-300 bg-white disabled:opacity-40 hover:enabled:border-burgundy-300"
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="px-3">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          className="grid size-9 place-items-center rounded-full border border-ivory-300 bg-white disabled:opacity-40 hover:enabled:border-burgundy-300"
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
