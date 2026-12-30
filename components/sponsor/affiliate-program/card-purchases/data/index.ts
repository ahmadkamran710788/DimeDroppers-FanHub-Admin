import type { Tone } from "@/components/sponsor/affiliate-program/styles";
import type { CardPurchaseStatus, CashbackHoldReason, CashbackStatus } from "@/utils/types/affiliate-program";

// The Card purchases tab's constants (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §6).

export const PAGE_SIZE = 20;

// "" = every status (the parameter is left out: the API refuses an empty one).
export type StatusFilter = "" | Exclude<CardPurchaseStatus, "NEEDS_SCHOOL">;
export const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "CLEARED", label: "Cleared" },
  { value: "CREDITED", label: "Credited" },
  { value: "SKIPPED", label: "Skipped" },
  { value: "REFUNDED", label: "Refunded" },
];

export const PURCHASE_TONE: Record<CardPurchaseStatus, Tone> = {
  PENDING: "amber",
  CLEARED: "blue",
  NEEDS_SCHOOL: "amber",
  CREDITED: "green",
  SKIPPED: "grey",
  REFUNDED: "red",
};

export const CASHBACK_TONE: Record<CashbackStatus, Tone> = {
  HELD: "amber",
  CHARGING: "blue",
  SENT: "green",
};

// Held cashback the merchant can release on the Billing tab; the other reasons wait on the fan or on fees.
export const BILLING_HOLDS: ReadonlySet<CashbackHoldReason> = new Set([
  "NO_MERCHANT_PAYMENT_METHOD",
  "MERCHANT_CHARGE_FAILED",
]);

// Skipped because no organization on the offer is active (invited, paused or removed): fixed on the offer, by
// picking an active one (the purchase names no offer, so it links to the Offers tab).
export const ORGANIZATION_SKIPS: ReadonlySet<string> = new Set(["NO_ACTIVE_ORGANIZATION"]);

export const COLUMNS = ["DATE", "STORE", "AMOUNT", "STATUS", "OFFER", "COMMISSION", "CASHBACK"];
export const GRID = "grid grid-cols-[1.1fr_1.2fr_0.8fr_1.1fr_1.3fr_0.8fr_1.2fr] gap-3 items-start @max-[1040px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1.3fr)_minmax(0,0.9fr)_minmax(0,1.2fr)] @max-[800px]:gap-x-0";

// A yyyy-mm-dd day's start or end in the viewer's time zone, as an ISO instant. The API reads a bare date as
// midnight UTC, which would leave out the last day's purchases.
export const dayStartIso = (day: string) => new Date(`${day}T00:00:00`).toISOString();
export const dayEndIso = (day: string) => new Date(`${day}T23:59:59.999`).toISOString();
