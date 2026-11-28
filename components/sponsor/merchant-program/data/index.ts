import type {
  MerchantCandidate,
  MerchantOrg,
  MerchantPayment,
  MerchantReceipt,
  ReceiptStatus,
} from "@/utils/types/merchant-program";

// Mock data for the Merchant Program until its API exists (the designer's sample merchant, Northpeak).
// use-merchant-program is the only reader, so the API replaces this file and that hook alone.

// The month being collected (yyyy-mm) and the day its giveback is due.
export const SAMPLE_PERIOD = "2026-11";
export const SAMPLE_DUE_ON = "2026-11-30";

// Where an organization's QR code leads, until the API sends each one's real upload link.
const uploadUrlOf = (code: string) => `https://dimedroppers.com/merchant/${code}`;

export const SAMPLE_LINKED_ORGS: MerchantOrg[] = [
  {
    id: "org-tla",
    name: "Twin Lakes Academy",
    shortName: "Twin Lakes",
    initials: "TLA",
    color: "#3d6f3e",
    trim: "#a3e3a5",
    ratePercent: 10,
    code: "DIME-NP-TLA-4821",
    uploadUrl: uploadUrlOf("DIME-NP-TLA-4821"),
  },
  {
    id: "org-lys",
    name: "Lakeview Youth Soccer Club",
    shortName: "Lakeview Soccer",
    initials: "LYS",
    color: "#3d5194",
    trim: "#9fb4f0",
    ratePercent: 8,
    code: "DIME-NP-LYS-7302",
    uploadUrl: uploadUrlOf("DIME-NP-LYS-7302"),
  },
  {
    id: "org-srh",
    name: "Silver Ridge High School",
    shortName: "Silver Ridge",
    initials: "SRH",
    color: "#5e4277",
    trim: "#cdb3ec",
    ratePercent: 10,
    code: "DIME-NP-SRH-1957",
    uploadUrl: uploadUrlOf("DIME-NP-SRH-1957"),
  },
];

// Organizations near the merchant's stores that aren't linked yet.
export const SAMPLE_NEARBY_ORGS: MerchantCandidate[] = [
  {
    id: "org-ncc",
    name: "Northfield Community College",
    shortName: "Northfield",
    initials: "NCC",
    color: "#7a4a2e",
    trim: "#f0b98f",
    code: "DIME-NP-NCC-6640",
    uploadUrl: uploadUrlOf("DIME-NP-NCC-6640"),
  },
  {
    id: "org-ks",
    name: "Kenosha Storm 12U Baseball",
    shortName: "Kenosha Storm",
    initials: "KS",
    color: "#2e6a6a",
    trim: "#8fd6d6",
    code: "DIME-NP-KS-3318",
    uploadUrl: uploadUrlOf("DIME-NP-KS-3318"),
  },
];

// This month's receipts, newest first.
export const SAMPLE_RECEIPTS: MerchantReceipt[] = [
  { id: "r1", orgId: "org-tla", memberName: "Jamie R.", memberRole: "Parent", storeName: "Northpeak · Lakeshore Dr", purchasedOn: "2026-11-24", totalCents: 6420, status: "VERIFIED" },
  { id: "r2", orgId: "org-lys", memberName: "Priya S.", memberRole: "Parent", storeName: "Northpeak · Lake Geneva", purchasedOn: "2026-11-23", totalCents: 5810, status: "REVIEW" },
  { id: "r3", orgId: "org-tla", memberName: "Dana K.", memberRole: "Parent", storeName: "Northpeak · Lakeshore Dr", purchasedOn: "2026-11-22", totalCents: 4190, status: "REVIEW" },
  { id: "r4", orgId: "org-srh", memberName: "Alex M.", memberRole: "Coach", storeName: "Northpeak · Kenosha", purchasedOn: "2026-11-20", totalCents: 11240, status: "VERIFIED" },
  { id: "r5", orgId: "org-tla", memberName: "Marcus T.", memberRole: "Player", storeName: "Northpeak · Kenosha", purchasedOn: "2026-11-18", totalCents: 2375, status: "VERIFIED" },
  { id: "r6", orgId: "org-lys", memberName: "Sam W.", memberRole: "Parent", storeName: "Northpeak · Lakeshore Dr", purchasedOn: "2026-11-15", totalCents: 3600, status: "VERIFIED" },
  {
    id: "r7",
    orgId: "org-srh",
    memberName: "Chris P.",
    memberRole: "Parent",
    storeName: "Northpeak · Lake Geneva",
    purchasedOn: "2026-11-12",
    totalCents: 1865,
    status: "REJECTED",
    rejectReason: "Receipt is from a different store",
  },
  { id: "r8", orgId: "org-tla", memberName: "Taylor B.", memberRole: "Player", storeName: "Northpeak · Lake Geneva", purchasedOn: "2026-11-09", totalCents: 2730, status: "VERIFIED" },
];

// Earlier months' givebacks, newest first.
export const SAMPLE_PAYMENTS: MerchantPayment[] = [
  { id: "p-2026-10", period: "2026-10", paidOn: "2026-11-01", receiptCount: 31, amountCents: 21230 },
  { id: "p-2026-09", period: "2026-09", paidOn: "2026-10-01", receiptCount: 24, amountCents: 16875 },
  { id: "p-2026-08", period: "2026-08", paidOn: "2026-09-01", receiptCount: 11, amountCents: 7440 },
];

// The giveback shares a merchant can pick when linking an organization, in percent.
export const DEFAULT_RATE = 10;
export const GIVEBACK_RATE_OPTIONS = [5, 8, 10, 15].map((rate) => ({ label: `${rate}%`, value: String(rate) }));

export const HOW_IT_WORKS = [
  { title: "Link an organization", text: "Choose a team or school and the share of each purchase you’ll give back." },
  { title: "Show their QR code", text: "Dime makes a code for each organization. Put it at your counters." },
  { title: "Members upload receipts", text: "Each scan and receipt becomes a record here for you to check." },
  { title: "Pay Dime the giveback", text: "One monthly payment. Dime passes each organization its share." },
];

// The stat cards' value bars: linked organizations, receipts, member sales, due to Dime.
export const STAT_TINTS = ["#3d6f3e", "#3d5194", "#5e4277", "#7a4a2e"];

export type ReceiptFilter = "ALL" | ReceiptStatus;

export const RECEIPT_FILTERS: { value: ReceiptFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "REVIEW", label: "Needs review" },
  { value: "VERIFIED", label: "Verified" },
  { value: "REJECTED", label: "Rejected" },
];

// A receipt status's badge: its words and colors.
export const RECEIPT_STATUS: Record<ReceiptStatus, { label: string; badge: string }> = {
  VERIFIED: { label: "Verified", badge: "bg-[#1d3a1e] text-[#a3e3a5]" },
  REVIEW: { label: "Needs review", badge: "bg-[#3d2a12] text-[#ffc999]" },
  REJECTED: { label: "Rejected", badge: "bg-[#3a1a1a] text-[#ff9a9a]" },
};

// The receipts table's columns (header and rows): receipt, member, organization, store and date, total,
// giveback, status.
export const RECEIPT_GRID =
  "grid grid-cols-[56px_1.4fr_1.5fr_1.2fr_0.8fr_0.8fr_1.6fr] gap-3.5 items-center";

// "2026-11" as "November 2026", or "November" with `monthOnly`.
export function monthLabel(period: string, monthOnly = false): string {
  const [year, month] = period.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", monthOnly ? { month: "long" } : { month: "long", year: "numeric" });
}

// "2026-11-30" as "Nov 30".
export function dayLabel(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
