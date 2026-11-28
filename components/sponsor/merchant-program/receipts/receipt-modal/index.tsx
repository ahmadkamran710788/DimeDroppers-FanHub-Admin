"use client";

import { formatShortDate } from "@/utils/helper";
import Button from "@/components/common/button";
import Modal from "@/components/common/modal";
import { formatCents } from "@/components/sponsor/sponsor-api";
import {
  ReceiptBadge,
  ReviewActions,
  givebackText,
} from "@/components/sponsor/merchant-program/receipts/receipt-row";
import type { PricedReceipt } from "@/components/sponsor/merchant-program/use-merchant-program";
import type { ReceiptStatus } from "@/utils/types/merchant-program";

interface ReceiptModalProps {
  // The receipt being viewed; null = closed.
  receipt: PricedReceipt | null;
  onClose: () => void;
  onSetStatus: (status: ReceiptStatus) => void;
}

// A receipt's details, with Verify and Reject while it needs review. The API will add the member's photo of it.
export default function ReceiptModal({ receipt, onClose, onSetStatus }: ReceiptModalProps) {
  if (!receipt) return null;
  const rows: [string, string][] = [
    ["Member", `${receipt.memberName} · ${receipt.memberRole}`],
    ["Organization", receipt.org.name],
    ["Store", receipt.storeName],
    ["Date", formatShortDate(receipt.purchasedOn)],
    ["Total", formatCents(receipt.totalCents)],
    [`Giveback · ${receipt.org.ratePercent}%`, givebackText(receipt)],
  ];

  return (
    <Modal isOpen onClose={onClose} title="Receipt" className="max-w-[min(440px,calc(100vw-2rem))]">
      <div className="w-full flex flex-col gap-5 text-midnight-navy">
        <dl className="w-full flex flex-col rounded-[12px] bg-[#f2f0ea] px-4 py-2">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 py-2 border-b border-dashed border-[#d6d2c6] last:border-b-0"
            >
              <dt className="text-sm text-midnight-navy/70">{label}</dt>
              <dd className="text-sm font-semibold text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-2">
          <ReceiptBadge status={receipt.status} />
          {receipt.status === "REJECTED" && receipt.rejectReason && (
            <span className="text-sm text-midnight-navy/70">{receipt.rejectReason}</span>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {receipt.status === "REVIEW" && (
            <ReviewActions
              onLight
              onSetStatus={(status) => {
                onSetStatus(status);
                onClose();
              }}
            />
          )}
          <Button label="Close" variant="secondary" onClick={onClose} className="h-9 min-w-0 px-4 text-[13px]" />
        </div>
      </div>
    </Modal>
  );
}
