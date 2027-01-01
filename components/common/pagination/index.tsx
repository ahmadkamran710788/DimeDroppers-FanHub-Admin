import Image from "next/image";
import { cn } from "@/utils/cn";

interface PaginationProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  // "Showing 1 to 10 of 22 games". Given, the whole Figma bar is drawn: the text on the left,
  // the page buttons on the right, on a faint strip with a bottom rule.
  summary?: string;
  className?: string;
}

// Page numbers to show: first 3, an ellipsis, then the last page (design pattern),
// always including the current page and its neighbours.
function pageItems(page: number, pageCount: number): (number | "…")[] {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const pages = new Set([1, 2, 3, page - 1, page, page + 1, pageCount]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ["…" as const, p] : [p]));
}

// Figma "Pagination": 24px circles at 10% white, the current page in steel blue, Inter Medium 14/16 (12px before
// the Dec 2026 update). A long page
// number (1,000 and up) widens its circle.
const circle =
  "h-6 min-w-6 px-0.5 shrink-0 rounded-full flex items-center justify-center text-sm font-medium leading-4 text-white transition-colors";

function Pages({ page, pageCount, onChange }: Omit<PaginationProps, "summary" | "className">) {
  return (
    <>
      <button
        type="button"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className={cn(circle, "bg-white/10 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed")}
      >
        <Image src="/icons/icon-arrow-left-md.svg" alt="" width={18} height={18} className="size-[18px]" />
      </button>
      {pageItems(page, pageCount).map((item, i) =>
        item === "…" ? (
          <span key={`gap-${i}`} className={cn(circle, "bg-white/10")}>...</span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            onClick={() => onChange(item)}
            className={cn(circle, item === page ? "bg-steel-blue" : "bg-white/10 hover:bg-white/20")}
          >
            {item}
          </button>
        )
      )}
      <button
        type="button"
        aria-label="Next page"
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
        className={cn(circle, "bg-white/10 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed")}
      >
        <Image src="/icons/icon-arrow-left-md.svg" alt="" width={18} height={18} className="size-[18px] rotate-180" />
      </button>
    </>
  );
}

export default function Pagination({ page, pageCount, onChange, summary, className }: PaginationProps) {
  if (summary !== undefined) {
    return (
      <div
        className={cn(
          "h-12 flex items-center justify-between gap-4 px-4 bg-white/[0.04] shadow-[inset_0px_-1px_0px_0px_#ffffff33]",
          // On phones the pages go under the text when both don't fit on a line.
          "max-sm:h-auto max-sm:min-h-12 max-sm:flex-wrap max-sm:gap-y-2 max-sm:py-3",
          className
        )}
      >
        {/* Figma "Captions": Inter Regular 14/19, 16px in. */}
        <span className="text-sm leading-[19px] text-white">{summary}</span>
        {pageCount > 1 && (
          <nav aria-label="Pagination" className="flex items-center gap-2 max-sm:flex-wrap">
            <Pages page={page} pageCount={pageCount} onChange={onChange} />
          </nav>
        )}
      </div>
    );
  }
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-2 max-sm:flex-wrap", className)}>
      <Pages page={page} pageCount={pageCount} onChange={onChange} />
    </nav>
  );
}
