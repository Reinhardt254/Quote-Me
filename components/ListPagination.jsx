"use client";

import { Button } from "@/components/ui/button";

export default function ListPagination({
  page = 1,
  totalPages = 1,
  total = 0,
  onPageChange,
  className = "",
}) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={`mt-8 flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <p className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
        {total ? ` · ${total} total` : ""}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange?.(page - 1)}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange?.(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
