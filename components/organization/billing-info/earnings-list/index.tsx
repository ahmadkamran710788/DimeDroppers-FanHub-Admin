import { cn } from "@/utils/cn";
import { PILL, money, monthOf, shortDate } from "@/components/organization/billing-info/data";
import type { OrgEarning } from "@/utils/types/org-billing";

// One earning: "Joe's Pizza · February 2027 · 60% of $3.84", its amount, and whether it is available yet.
// A negative amount is a reversal.
export default function EarningsList({ items }: { items: OrgEarning[] }) {
  return (
    <ul className="flex flex-col">
      {items.map((e) => {
        const reversal = e.amountCents < 0;
        return (
          <li key={e.id} className="flex flex-wrap items-center gap-3.5 px-4 py-4 sm:px-5 border-b border-[#1e2026] last:border-b-0">
            <div className="flex-[1_1_260px] min-w-0 flex flex-col gap-1">
              <span className="text-[15px] font-semibold break-words">{e.merchantName}</span>
              <span className="text-[13px] text-[#a1a1aa] break-words">
                {reversal
                  ? `${monthOf(e.periodStart)} · Reversal`
                  : `${monthOf(e.periodStart)} · ${e.orgShareBps / 100}% of ${money(e.commissionNetCents)}`}
              </span>
            </div>
            <span
              className={cn(
                PILL,
                e.isAvailable ? "bg-[#052e16] text-[#86efac]" : "bg-white/10 text-[#d4d4d8]"
              )}
            >
              {e.isAvailable ? "Available" : `On hold until ${shortDate(e.availableAt)}`}
            </span>
            <span
              className={cn(
                "ml-auto sm:ml-0 min-w-20 text-right font-display font-black text-[22px] leading-none tabular-nums",
                reversal && "text-[#fca5a5]"
              )}
            >
              {money(e.amountCents)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
