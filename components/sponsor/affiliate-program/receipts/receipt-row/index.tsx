import { cn } from "@/utils/cn";
import { formatInstantDate } from "@/utils/helper";
import { formatCents } from "@/components/sponsor/sponsor-api";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { CLAIM_TONE, storeLine } from "@/components/sponsor/affiliate-program/data";
import { RECEIPT_GRID } from "@/components/sponsor/affiliate-program/receipts/data";
import type { MerchantReceiptRow } from "@/utils/types/affiliate-program";

interface ReceiptRowProps {
  receipt: MerchantReceiptRow;
  onOpen: () => void;
}

// One receipt in the queue: purchase, fan, offer, store, school, total and where it stands (overdue in red, due
// soon in amber). Opens the receipt.
export default function ReceiptRow({ receipt, onOpen }: ReceiptRowProps) {
  const waiting = receipt.tab === "TO_REVIEW";
  return (
    // A clickable table row (it opens the receipt), not an action button.
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        RECEIPT_GRID,
        "w-full text-left px-3.5 py-3 bg-[#0b0b0b] border rounded-[12px] text-white transition-colors hover:border-[#3a3a3a]",
        waiting && receipt.isOverdue ? "border-[#5a2a2a]" : "border-[#262626]"
      )}
    >
      <span className="min-w-0">
        <span className="block text-[15px]">{formatInstantDate(receipt.purchaseAt)}</span>
        <span className="block text-[13px] text-[#a8a8a8] truncate">{receipt.receiptNumber ?? "No receipt number"}</span>
      </span>
      <span className="min-w-0 text-[15px] font-semibold truncate">{receipt.fan.displayName}</span>
      <span className="min-w-0 text-sm truncate">{receipt.offer.title}</span>
      <span className="min-w-0 text-sm truncate">{storeLine(receipt.store)}</span>
      <span className="min-w-0 text-sm truncate">{receipt.school.name ?? "—"}</span>
      <span className="text-[15px] font-semibold text-right">{formatCents(receipt.receiptTotalCents)}</span>
      <span className="flex flex-wrap items-center gap-1.5">
        <StatusBadge label={receipt.statusLabel} tone={CLAIM_TONE[receipt.status]} className="whitespace-normal" />
        {waiting && receipt.isOverdue && <StatusBadge label="Overdue" tone="red" />}
        {waiting && !receipt.isOverdue && receipt.isDueSoon && <StatusBadge label="Due soon" tone="amber" />}
        {receipt.needsCloserLook && <StatusBadge label="Check closely" tone="violet" />}
      </span>
    </button>
  );
}
