import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface StatGridProps {
  // The columns and gaps from 640px up; phones always get the layout below.
  className?: string;
  children: ReactNode;
}

// The number style phones share: 28px extra bold, and a step down for amounts too long for half a narrow phone
// ("$1,250,000.00"), so they're never cut. Add it to a card's value.
// The narrow widths are in rem (374px, 389px): Tailwind only sorts them after max-sm when the units match.
export const phoneValueStyle = (value: string) =>
  cn(
    "max-sm:text-[28px] max-sm:leading-8 max-sm:font-extrabold",
    value.length > 10 && "max-[23.375rem]:text-[22px]",
    value.length > 13 && "max-sm:text-[22px] max-[23.375rem]:text-[19px]"
  );

// The padding phones share.
export const PHONE_CARD_PADDING = "max-sm:p-4 max-[24.3125rem]:p-3";

// For a card of three lines (label, number, note): on phones each lines up with the same line of the card beside it,
// even when one label wraps.
export const PHONE_CARD_ROWS = "max-sm:grid max-sm:row-span-3 max-sm:grid-rows-subgrid max-sm:gap-1";

// A row of number cards. On phones every page shows them two a row, 12px apart, and an odd last one full width.
export default function StatGrid({ className, children }: StatGridProps) {
  return (
    <div className={cn("grid max-sm:grid-cols-2 max-sm:gap-3 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2", className)}>
      {children}
    </div>
  );
}
