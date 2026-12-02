import { cn } from "@/utils/cn";
import { PILL, WITHDRAWAL_TONE, bankLabel, money, shortDate } from "@/components/organization/billing-info/data";
import type { OrgWithdrawal } from "@/utils/types/org-billing";

// "Arrives Mar 22", "Paid Mar 22", or the failure reason.
const whenText = (w: OrgWithdrawal) =>
  w.status === "PAID" && w.paidAt
    ? `Paid ${shortDate(w.paidAt)}`
    : w.status === "FAILED"
      ? (w.failureMessage ?? "The amount is back in Available.")
      : w.arrivalDate
        ? `Arrives about ${shortDate(w.arrivalDate)}`
        : null;

// One withdrawal: date, amount, Stripe's fee and what reached the bank, the bank, and its status.
export default function WithdrawalsList({ items }: { items: OrgWithdrawal[] }) {
  return (
    <ul className="flex flex-col">
      {items.map((w) => {
        const meta = [
          `Fee ${money(w.feeCents)}, ${money(w.netAmountCents)} to bank`,
          bankLabel(w.bankName, w.bankLast4),
          whenText(w),
        ].filter(Boolean);
        return (
          <li key={w.id} className="flex flex-wrap items-center gap-3.5 px-4 py-4 sm:px-5 border-b border-[#1e2026] last:border-b-0">
            <div className="flex-[1_1_260px] min-w-0 flex flex-col gap-1">
              <span className="text-[15px] font-semibold">Withdrawal · {shortDate(w.createdAt)}</span>
              <span className={cn("text-[13px] break-words", w.status === "FAILED" ? "text-[#fca5a5]" : "text-[#a1a1aa]")}>
                {meta.join(" · ")}
              </span>
            </div>
            <span className={cn(PILL, WITHDRAWAL_TONE[w.status])}>{w.statusLabel}</span>
            <span className="ml-auto sm:ml-0 min-w-20 text-right font-display font-black text-[22px] leading-none tabular-nums">
              {money(w.amountCents)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
