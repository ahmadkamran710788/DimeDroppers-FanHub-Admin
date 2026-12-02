import { formatCents } from "@/components/sponsor/sponsor-api";
import type { PayoutAccount, WithdrawalStatus } from "@/utils/types/org-billing";

// Billing info / earnings (FANHUB_ORG_BILLING_FRONTEND.md): labels, colours and formatting shared by its sections.

// Earnings and withdrawals per page.
export const PAGE_SIZE = 20;

// "$2.30"; a negative amount keeps its minus ("-$1.20").
export const money = (cents: number) => formatCents(cents);

// "Mar 24", or "Mar 24, 2027" when the year is not this one.
export const shortDate = (iso: string) => {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(!sameYear && { year: "numeric" }) });
};

// "February 2027" (an earning's month; the period starts on the 1st, read in UTC).
export const monthOf = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

// "CHASE •••• 6789", or null without a bank.
export const bankLabel = (bankName: string | null, last4: string | null) =>
  last4 ? `${bankName ?? "Bank"} •••• ${last4}` : null;

// The payout account's button: what it says, or null when there is none (payouts disabled).
export function payoutAction(account: PayoutAccount | null): string | null {
  if (!account) return "Set up payouts";
  if (account.status === "VERIFIED") return "Update bank details";
  if (account.status === "DISABLED") return null;
  return "Continue setup";
}

// The pill beside the payout account's status.
export const ACCOUNT_TONE: Record<PayoutAccount["status"], string> = {
  ONBOARDING: "bg-[#422006] text-[#fcd34d]",
  RESTRICTED: "bg-[#422006] text-[#fcd34d]",
  VERIFIED: "bg-[#052e16] text-[#86efac]",
  DISABLED: "bg-[#450a0a] text-[#fca5a5]",
};

export const WITHDRAWAL_TONE: Record<WithdrawalStatus, string> = {
  REQUESTED: "bg-white/10 text-[#d4d4d8]",
  PROCESSING: "bg-[#172554] text-[#93c5fd]",
  PAID: "bg-[#052e16] text-[#86efac]",
  FAILED: "bg-[#450a0a] text-[#fca5a5]",
};

// A status pill's shape (the colours come from the tones above).
export const PILL = "rounded-full px-2.5 py-[3px] text-xs font-bold tracking-[0.5px] whitespace-nowrap";

// "$30.00" typed → 3000 cents; null when it isn't an amount with at most two decimals.
export function toCents(text: string): number | null {
  const clean = text.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}
