import type { ReceiptHistoryType, ReceiptTab } from "@/utils/types/affiliate-program";

// The Receipts tab's choices (FANHUB_MERCHANT_RECEIPTS_FRONTEND.md §2.2).

export const RECEIPT_TABS: { value: ReceiptTab; label: string }[] = [
  { value: "TO_REVIEW", label: "To review" },
  { value: "WAITING_ON_FAN", label: "Waiting on fan" },
  { value: "DECIDED", label: "Decided" },
  { value: "ALL", label: "All" },
];

export const SORTS = [
  { value: "oldest", label: "Oldest first" },
  { value: "newest", label: "Newest first" },
  { value: "due_soon", label: "Due soonest" },
];

export type ReceiptFlag = "risk" | "overdue";
export const FLAG_FILTERS: { value: ReceiptFlag; label: string }[] = [
  { value: "risk", label: "Needs a closer look" },
  { value: "overdue", label: "Overdue" },
];

export const HISTORY_LABELS: Record<ReceiptHistoryType, string> = {
  SUBMITTED: "Fan submitted the receipt",
  APPROVED: "Approved",
  ADJUSTED_APPROVED: "Approved with a changed amount",
  REJECTED: "Rejected",
  INFO_REQUESTED: "Asked the fan for more information",
  FAN_RESPONDED: "Fan replied",
  WITHDRAWN: "Fan withdrew the receipt",
  INFO_EXPIRED: "Closed: the fan didn't reply in time",
  REVIEW_OVERDUE: "Review time passed",
  REVERSED: "Commission reversed",
};

export const ACTOR_LABELS = { FAN: "Fan", MERCHANT: "You", SYSTEM: "Dime" } as const;

// The receipts table's columns (header and rows).
export const RECEIPT_GRID =
  "grid grid-cols-[1fr_1fr_1.4fr_1.2fr_1.2fr_0.8fr_1.4fr] gap-3.5 items-center";
