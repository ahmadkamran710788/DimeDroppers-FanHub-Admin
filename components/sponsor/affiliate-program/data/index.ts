import { routes } from "@/utils/routes";
import type { FieldError } from "@/components/sponsor/sponsor-api";
import type { Tone } from "@/components/sponsor/affiliate-program/styles";
import type {
  ClaimStatus,
  InvoiceStatus,
  MerchantAssociationStatus,
  MerchantProgramStatus,
  OfferBenefitType,
  OfferScope,
  OfferStatus,
  OfferVersion,
  ReversalReason,
  StatementStatus,
} from "@/utils/types/affiliate-program";

// Constants and small helpers shared by the Affiliate Program screens (the backend's merchant program,
// docs/endpoints/FANHUB_MERCHANT_*_FRONTEND.md).

// The tab bar under the page title; each tab is its own page.
export const TABS = [
  { label: "Overview", href: routes.ui.sponsor.affiliateProgram },
  { label: "Offers", href: routes.ui.sponsor.affiliateOffers },
  { label: "Receipts", href: routes.ui.sponsor.affiliateReceipts },
  { label: "Organizations", href: routes.ui.sponsor.affiliateOrganizations },
  { label: "Stores", href: routes.ui.sponsor.affiliateStores },
  { label: "Statements", href: routes.ui.sponsor.affiliateStatements },
  { label: "Billing", href: routes.ui.sponsor.affiliateBilling },
] as const;
export type AffiliateTab = (typeof TABS)[number]["label"];

// The tab a path belongs to: the longest tab path it starts with (Overview is the program's root).
export function tabOf(pathname: string): AffiliateTab {
  const match = [...TABS]
    .sort((a, b) => b.href.length - a.href.length)
    .find((tab) => pathname === tab.href || pathname.startsWith(`${tab.href}/`));
  return match?.label ?? "Overview";
}

// The approved line about where commission goes (SDS §6.1, §8). Never "X% goes to the school".
export const DISCLOSURE =
  "Eligible purchases generate affiliate commission proceeds shared with participating programs.";

export const HOW_IT_WORKS = [
  { title: "Choose your stores", text: "Switch on the stores that take part. Joining is free, with no subscription." },
  { title: "Add organizations", text: "Pick the schools and teams near you whose fans can use your offers." },
  { title: "Publish an offer", text: "Set the fan benefit and your commission, then put its QR code at the counter." },
  {
    title: "Review receipts",
    text: "Fans upload receipts. You approve them, and commission owed is charged automatically once it reaches $100, or at month end.",
  },
];

// Publish / resume blockers fixed on the Billing tab (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.7): no automatic
// payment under the current terms, or offers paused by a failed commission payment.
export const BILLING_ISSUES: ReadonlySet<string> = new Set(["AUTOPAY_REQUIRED", "BILLING_HOLD"]);

// The stat cards' value bars.
export const STAT_TINTS = ["#3d6f3e", "#3d5194", "#5e4277", "#7a4a2e", "#2e6a6a"];

// What an offer applies to, in our words: these replace the API's scope labels ("Whole store" / "One product").
export const SCOPE_LABELS: Record<OfferScope, string> = {
  STORE: "Entire transaction",
  PRODUCT: "Product level",
};

// 800 → "8%", 850 → "8.5%".
export const percentOf = (bps: number) => `${Number((bps / 100).toFixed(2))}%`;

// "$5.00" style amounts for whole dollars too.
export const centsLabel = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

// What a fan gets at the till, in words ("10% off", "$5.00 off", the store's own text, or nothing).
export function benefitText(version: Pick<
  OfferVersion,
  "benefitType" | "benefitPercentBps" | "benefitAmountCents" | "fanBenefit"
>): string {
  const type: OfferBenefitType = version.benefitType;
  if (type === "PERCENT_OFF" && version.benefitPercentBps !== null) return `${percentOf(version.benefitPercentBps)} off`;
  if (type === "AMOUNT_OFF" && version.benefitAmountCents !== null) return `${centsLabel(version.benefitAmountCents)} off`;
  if (type === "OTHER" && version.fanBenefit) return version.fanBenefit;
  return "No fan discount";
}

// "Downtown · Austin, TX"; the parts there are.
export const storeLine = (store: { name: string | null; city: string | null; state: string | null }) =>
  [store.name, [store.city, store.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ") || "Store";

// A moment as "Feb 10, 2027, 7:30 PM" in the viewer's time zone.
export const dateTimeLabel = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// "1 entry" / "3 entries".
export const entriesLabel = (count: number) => `${count} ${count === 1 ? "entry" : "entries"}`;

// The backend's field errors whose path is one of the form's fields, as the form's error map. List paths
// ("sponsorLocationIds.2") count for their field.
export function fieldErrorsOf(errors: FieldError[] | undefined, fields: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const err of errors ?? []) {
    const field = err.path.split(/[.[]/)[0];
    if (fields.includes(field) && !out[field]) out[field] = err.message;
  }
  return out;
}

// ── Status tones ──

export const PROGRAM_TONE: Record<MerchantProgramStatus, Tone> = { ACTIVE: "green", SUSPENDED: "red", CANCELLED: "grey" };

export const OFFER_TONE: Record<OfferStatus, Tone> = {
  DRAFT: "violet",
  PUBLISHED: "green",
  PAUSED: "amber",
  EXPIRED: "grey",
  ARCHIVED: "grey",
};

export const ASSOCIATION_TONE: Record<MerchantAssociationStatus, Tone> = {
  PENDING_APPROVAL: "amber",
  ACTIVE: "green",
  SUSPENDED: "grey",
  DECLINED: "red",
  EXPIRED: "grey",
  REMOVED: "grey",
};

export const CLAIM_TONE: Record<ClaimStatus, Tone> = {
  PENDING_MERCHANT: "amber",
  RISK_HOLD: "amber",
  INFO_REQUESTED: "blue",
  APPROVED: "green",
  ADJUSTED_APPROVED: "green",
  REJECTED: "red",
  WITHDRAWN: "grey",
};

export const STATEMENT_TONE: Record<StatementStatus, Tone> = {
  OPEN: "violet",
  IN_REVIEW: "amber",
  FINALIZED: "blue",
  INVOICED: "blue",
  PARTIALLY_PAID: "amber",
  PAID: "green",
  OVERDUE: "red",
};

export const INVOICE_TONE: Record<InvoiceStatus, Tone> = {
  CREATING: "grey",
  OPEN: "amber",
  PAYMENT_FAILED: "red",
  PAID: "green",
  VOID: "grey",
  UNCOLLECTIBLE: "red",
  SETTLED_BY_CREDIT: "green",
};

// ── Reasons (FANHUB_MERCHANT_RECEIPTS_FRONTEND.md §2.4, FANHUB_MERCHANT_STATEMENTS_FRONTEND.md §3.2) ──

export const REJECT_REASONS = [
  { value: "NOT_OUR_STORE", label: "This receipt is not from our store" },
  { value: "NO_MATCHING_SALE", label: "We could not find this sale" },
  { value: "AMOUNT_MISMATCH", label: "The amounts do not match our records" },
  { value: "DUPLICATE", label: "This purchase was already claimed" },
  { value: "OUTSIDE_OFFER_TERMS", label: "This purchase does not meet the offer terms" },
  { value: "RETURNED_OR_VOIDED", label: "This purchase was returned or voided" },
  { value: "UNREADABLE_RECEIPT", label: "The receipt cannot be read" },
  { value: "OTHER", label: "Other reason" },
];

export const ADJUST_REASONS = [
  { value: "TAX_OR_TIP_REMOVED", label: "Tax or tip removed" },
  { value: "EXCLUDED_ITEMS_REMOVED", label: "Items outside the offer removed" },
  { value: "PARTIAL_RETURN", label: "Part of the purchase was returned" },
  { value: "AMOUNT_CORRECTED", label: "Amount corrected from our records" },
  { value: "OTHER", label: "Other reason" },
];

export const REVERSAL_REASONS: { value: ReversalReason; label: string }[] = [
  { value: "FULL_RETURN", label: "The whole purchase was returned" },
  { value: "PARTIAL_RETURN", label: "Part of the purchase was returned" },
  { value: "CHARGEBACK", label: "Chargeback" },
  { value: "VOIDED", label: "The sale was voided" },
  { value: "APPROVED_IN_ERROR", label: "Approved by mistake" },
  { value: "OTHER", label: "Other reason" },
];
