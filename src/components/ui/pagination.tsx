"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
  className?: string;
}

/** Compact page switcher used across book/exam browsing. Keeps the same look everywhere. */
export function Pagination({ page, totalPages, onPage, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const candidates = new Set(
    [1, totalPages, page, page - 1, page + 1].filter((p) => p >= 1 && p <= totalPages),
  );
  const sorted = [...candidates].sort((a, b) => a - b);
  const items: Array<number | "…"> = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) items.push("…");
    items.push(p);
    prev = p;
  }

  return (
    <nav
      aria-label="পৃষ্ঠা নির্বাচন"
      className={cn("flex flex-wrap items-center justify-center gap-1.5", className)}
    >
      <Button
        size="icon-sm"
        variant="outline"
        aria-label="আগের পৃষ্ঠা"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="size-9 rounded-lg border-teal-500/30 hover:border-teal-400 hover:bg-teal-500/10"
      >
        <ChevronLeft className="size-4" />
      </Button>
      {items.map((item, i) =>
        item === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-xs text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={item}
            size="icon-sm"
            variant={item === page ? "default" : "outline"}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onPage(item)}
            className={cn(
              "size-9 rounded-lg text-sm font-semibold",
              item === page
                ? "bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 shadow-[0_0_18px_rgba(244,185,66,.35)]"
                : "border-teal-500/30 hover:border-teal-400 hover:bg-teal-500/10",
            )}
          >
            {item}
          </Button>
        ),
      )}
      <Button
        size="icon-sm"
        variant="outline"
        aria-label="পরের পৃষ্ঠা"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}
        className="size-9 rounded-lg border-teal-500/30 hover:border-teal-400 hover:bg-teal-500/10"
      >
        <ChevronRight className="size-4" />
      </Button>
    </nav>
  );
}
