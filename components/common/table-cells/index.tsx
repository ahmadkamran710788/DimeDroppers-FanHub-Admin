import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

// The pieces the redesign's tables share (Figma "Table": Fundraising 1379:10202, Sponsors 1492:13733): a 1px
// bottom rule on every row and header cell, the 40px header cells, and the body text styles.

export const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";

// A header cell: Inter Medium 14/16 white capitals on an 8% fill ("Caption Button", 12px before the Dec 2026
// update). data-head: hidden where the rows become cards (globals.css).
export function HeadCell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-head className={cn("h-10 flex items-center bg-[#ffffff14] px-2", RULE, className)}>
      <span className="text-sm font-medium leading-4 uppercase text-white whitespace-nowrap">{children}</span>
    </div>
  );
}

// Body text: Inter Regular 14/20 white; the second line Regular 14/19 at 70% ("Captions", 12px before the update).
export const BODY = "text-sm leading-5 text-white";
export const SUB = "text-sm leading-[19px] text-white/70";
// A row's main line (a sponsor, a package, an add-on): Inter Medium 16/24 white.
export const TITLE = "text-base font-medium leading-6 text-white";
