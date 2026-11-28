import { cn } from "@/utils/cn";
import { formatShortDate } from "@/utils/helper";
import Button from "@/components/common/button";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { RECEIPT_GRID, RECEIPT_STATUS } from "@/components/sponsor/merchant-program/data";
import type { PricedReceipt } from "@/components/sponsor/merchant-program/use-merchant-program";
import type { ReceiptStatus } from "@/utils/types/merchant-program";

interface ReceiptRowProps {
  receipt: PricedReceipt;
  onView: () => void;
  onSetStatus: (status: ReceiptStatus) => void;
}

// A status's badge (also in the receipt popup).
export function ReceiptBadge({ status }: { status: ReceiptStatus }) {
  const { label, badge } = RECEIPT_STATUS[status];
  return (
    <span className={cn("text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap", badge)}>{label}</span>
  );
}

interface ReviewActionsProps {
  onSetStatus: (status: ReceiptStatus) => void;
  // On the white receipt popup, Reject takes a darker red so it stays readable.
  onLight?: boolean;
}

// Verify and Reject, for a receipt that needs review (also in the receipt popup).
export function ReviewActions({ onSetStatus, onLight = false }: ReviewActionsProps) {
  return (
    <>
      <Button
        label="Verify"
        onClick={() => onSetStatus("VERIFIED")}
        className="h-9 min-w-0 px-3 rounded-[8px] bg-[#1d3a1e] border border-[#2f5d31] text-[#c8f0c9] text-[13px] font-bold"
      />
      <Button
        label="Reject"
        onClick={() => onSetStatus("REJECTED")}
        className={cn(
          "h-9 min-w-0 px-3 rounded-[8px] bg-transparent border text-[13px] font-semibold",
          onLight ? "border-[#e8b4b4] text-[#b42318]" : "border-[#5a2a2a] text-[#ff9a9a]"
        )}
      />
    </>
  );
}

// What a receipt gives back: nothing for a rejected one; greyed until it's verified.
export const givebackText = (receipt: PricedReceipt) =>
  receipt.status === "REJECTED" ? "—" : formatCents(receipt.givebackCents);

// A paper receipt's outline, standing in for the photo until the API sends receipt images.
function ReceiptThumb() {
  return (
    <span className="w-[34px] h-10 flex flex-col gap-[3px]">
      <span className="h-[3px] w-4/5 rounded-sm bg-[#999]" />
      <span className="h-[3px] w-full rounded-sm bg-[#bbb]" />
      <span className="h-[3px] w-3/5 rounded-sm bg-[#bbb]" />
      <span className="h-[3px] w-[90%] rounded-sm bg-[#bbb]" />
      <span className="mt-auto self-end h-1 w-1/2 rounded-sm bg-[#666]" />
    </span>
  );
}

// One receipt in the table: who, where, how much, and its status (with Verify and Reject while it needs review).
export default function ReceiptRow({ receipt, onView, onSetStatus }: ReceiptRowProps) {
  return (
    <div className={cn(RECEIPT_GRID, "px-3.5 py-3 bg-[#0b0b0b] border border-[#262626] rounded-[12px]")}>
      <Button
        size="icon"
        aria-label={`View receipt from ${receipt.memberName}`}
        icon={<ReceiptThumb />}
        onClick={onView}
        className="w-11 h-[52px] rounded-[6px] bg-[#f2f0ea] hover:bg-white"
      />
      <div className="min-w-0">
        <div className="text-[15px] font-semibold">{receipt.memberName}</div>
        <div className="text-[13px] text-[#a8a8a8]">{receipt.memberRole}</div>
      </div>
      <div className="min-w-0 text-sm">{receipt.org.name}</div>
      <div className="min-w-0">
        <div className="text-sm">{receipt.storeName}</div>
        <div className="text-[13px] text-[#a8a8a8]">{formatShortDate(receipt.purchasedOn)}</div>
      </div>
      <div className="text-[15px] font-semibold text-right">{formatCents(receipt.totalCents)}</div>
      <div
        className={cn(
          "text-[15px] font-bold text-right",
          receipt.status === "VERIFIED" ? "text-[#d9ccff]" : "text-[#8a8a8a]"
        )}
      >
        {givebackText(receipt)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ReceiptBadge status={receipt.status} />
        {receipt.status === "REVIEW" && <ReviewActions onSetStatus={onSetStatus} />}
        {receipt.status === "REJECTED" && receipt.rejectReason && (
          <span className="w-full text-xs text-[#bdbdbd]">{receipt.rejectReason}</span>
        )}
      </div>
    </div>
  );
}
