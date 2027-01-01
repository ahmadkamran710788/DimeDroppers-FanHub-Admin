import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import { GRADIENT_BUTTON, PANEL, SECTION_HEADING } from "@/components/sponsor/billing-info/data";
import { money, shortDate } from "@/components/organization/billing-info/data";
import type { OrgBalance } from "@/utils/types/org-billing";
import StatGrid, { PHONE_CARD_PADDING, PHONE_CARD_ROWS, phoneValueStyle } from "@/components/common/stat-grid";

interface BalanceCardsProps {
  balance: OrgBalance;
  // Days a payment is held before it is available (billing info).
  holdDays: number;
  // Whether Withdraw can be pressed (the page also allows it with no payout account: it starts setup).
  withdrawEnabled: boolean;
  // Why it can't, under the button.
  withdrawHint: string | null;
  onWithdraw: () => void;
}

// Available, On hold, Expected and Paid out, with Withdraw.
export default function BalanceCards({ balance, holdDays, withdrawEnabled, withdrawHint, onWithdraw }: BalanceCardsProps) {
  const cards = [
    { label: "Available", value: balance.availableCents, note: "Ready to withdraw", strong: true },
    {
      label: "On hold",
      value: balance.onHoldCents,
      note: balance.nextAvailableAt ? `Next on ${shortDate(balance.nextAvailableAt)}` : `Held ${holdDays} days after payment`,
    },
    { label: "Expected", value: balance.expectedCents, note: "Not paid by merchants yet" },
    { label: "Paid out", value: balance.paidOutCents, note: "Sent to your bank" },
  ];

  return (
    <section aria-labelledby="balance-title" className="flex flex-col gap-3.5">
      <h3 id="balance-title" className={SECTION_HEADING}>
        Earnings
      </h3>
      <StatGrid className="sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((c) => (
          <div key={c.label} className={cn(PANEL, "min-w-0 flex flex-col gap-2 p-4 sm:p-5", PHONE_CARD_ROWS, PHONE_CARD_PADDING, c.strong && "border-[#4338ca]")}>
            <span className="text-[13px] text-[#a1a1aa]">{c.label}</span>
            <span className={cn("font-display font-black text-[28px] leading-none tabular-nums max-sm:normal-nums max-sm:whitespace-nowrap", phoneValueStyle(money(c.value)))}>{money(c.value)}</span>
            <span className="text-xs text-[#71717a]">{c.note}</span>
          </div>
        ))}
      </StatGrid>
      {balance.inProgressCents > 0 && (
        <p className="text-[13px] text-[#a1a1aa]">{money(balance.inProgressCents)} is on its way to your bank.</p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {withdrawHint && <span className="text-[13px] text-[#a1a1aa]">{withdrawHint}</span>}
        <Button label="Withdraw" onClick={onWithdraw} disabled={!withdrawEnabled} className={cn(GRADIENT_BUTTON, "disabled:opacity-40")} />
      </div>
    </section>
  );
}
