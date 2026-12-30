import Link from "next/link";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { formatInstantDate } from "@/utils/helper";
import { formatCents } from "@/components/sponsor/sponsor-api";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { dateTimeLabel, percentOf, storeLine } from "@/components/sponsor/affiliate-program/data";
import {
  BILLING_HOLDS,
  CASHBACK_TONE,
  GRID,
  ORGANIZATION_SKIPS,
  PURCHASE_TONE,
} from "@/components/sponsor/affiliate-program/card-purchases/data";
import type { CardPurchase } from "@/utils/types/affiliate-program";

const SUB = "block text-xs text-[#a8a8a8] mt-1";
const GO_LINK = "mt-1 inline-block text-xs font-bold text-white underline hover:text-[#c9b8ff]";
// The API writes the status labels, and a long one ("Waiting for the payment to clear") would overflow its column
// into the next: let it wrap onto a second line inside the cell. rounded-xl is the same pill on one line (24px tall).
const WRAPPING_BADGE = "inline-block whitespace-normal rounded-xl";

// One card purchase: when and where, the card amount (and any refund), its status (with why it earned nothing),
// the offer and organization it was credited to, the net commission and the fan's cashback. No fan or card
// details: the API sends none.
export default function PurchaseRow({ purchase }: { purchase: CardPurchase }) {
  const { commission, cashback, currency } = purchase;
  const hasCommission = commission.accruedCents !== 0 || commission.reversedCents !== 0;

  return (
    <div data-row className={cn(GRID, "px-3 py-3 rounded-[10px] border border-[#262626] bg-[#0b0b0b] text-sm")}>
      <span data-label="Date" data-wide>{dateTimeLabel(purchase.purchaseAt)}</span>

      <span data-main className="min-w-0 break-words @max-[800px]:font-semibold">{purchase.store ? storeLine(purchase.store) : "—"}</span>

      <span data-label="Amount" className="text-right">
        <span className="font-semibold">{formatCents(purchase.amountCents, currency)}</span>
        {purchase.refundedCents > 0 && (
          <span className={cn(SUB, "text-[#ff9a9a]")}>−{formatCents(purchase.refundedCents, currency)} refunded</span>
        )}
      </span>

      <span data-label="Status" data-wide className="min-w-0">
        <StatusBadge
          label={purchase.statusLabel}
          tone={PURCHASE_TONE[purchase.status] ?? "grey"}
          className={WRAPPING_BADGE}
        />
        {purchase.skipReasonLabel && <span className={SUB}>{purchase.skipReasonLabel}</span>}
        {purchase.skipReason && ORGANIZATION_SKIPS.has(purchase.skipReason) && (
          <Link href={routes.ui.sponsor.affiliateOffers} className={GO_LINK}>
            Go to Offers
          </Link>
        )}
      </span>

      <span data-label="Offer" data-wide className="min-w-0 break-words">
        {purchase.offer?.title ?? "—"}
        {purchase.organization?.name && <span className={SUB}>{purchase.organization.name}</span>}
      </span>

      <span data-label="Commission" className="text-right">
        {hasCommission ? (
          <>
            <span className="font-semibold">{formatCents(commission.netCents, currency)}</span>
            {commission.rateBps !== null && <span className={SUB}>at {percentOf(commission.rateBps)}</span>}
            {commission.reversedCents > 0 && (
              <span className={SUB}>−{formatCents(commission.reversedCents, currency)} reversed</span>
            )}
          </>
        ) : (
          "—"
        )}
      </span>

      <span data-label="Cashback" data-wide className="min-w-0">
        {cashback ? (
          <>
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{formatCents(cashback.amountCents, currency)}</span>
              <StatusBadge
                label={cashback.statusLabel}
                tone={CASHBACK_TONE[cashback.status] ?? "grey"}
                className={WRAPPING_BADGE}
              />
            </span>
            {cashback.status === "HELD" && cashback.holdReasonLabel && (
              <span className={SUB}>{cashback.holdReasonLabel}</span>
            )}
            {cashback.status === "HELD" && cashback.holdReason && BILLING_HOLDS.has(cashback.holdReason) && (
              <Link href={routes.ui.sponsor.affiliateBilling} className={GO_LINK}>
                Go to Billing
              </Link>
            )}
            {cashback.status === "SENT" && cashback.chargedAt && (
              <span className={SUB}>on {formatInstantDate(cashback.chargedAt)}</span>
            )}
          </>
        ) : (
          "—"
        )}
      </span>
    </div>
  );
}
