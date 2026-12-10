import { routes } from "@/utils/routes";
import type { FieldError } from "@/components/sponsor/sponsor-api";
import type { Tone } from "@/components/sponsor/affiliate-program/styles";
import type {
  InvoiceStatus,
  MerchantAssociationStatus,
  MerchantProgramStatus,
  OfferBenefitType,
  OfferScope,
  OfferStatus,
  OfferVersion,
  StatementStatus,
} from "@/utils/types/affiliate-program";

// Constants and small helpers shared by the Affiliate Program screens (the backend's merchant program,
// docs/endpoints/FANHUB_MERCHANT_*_FRONTEND.md).

// The tab bar under the page title; each tab is its own page.
export const TABS = [
  { label: "Overview", href: routes.ui.sponsor.affiliateProgram },
  { label: "Offers", href: routes.ui.sponsor.affiliateOffers },
  { label: "Card purchases", href: routes.ui.sponsor.affiliateCardPurchases },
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

// The line fans see on every offer (the backend's fan disclosure since 9 Dec 2026). Organizations get no share
// of the commission, so never "X% goes to the school".
export const DISCLOSURE =
  "Pay with a linked card at a participating store to earn the cashback shown on the offer. The merchant also pays Dime Droppers a commission on eligible purchases.";

export const HOW_IT_WORKS = [
  {
    title: "Set up your stores",
    text: "Switch on the stores that take part, add their merchant IDs and make one test purchase. Joining is free.",
  },
  { title: "Add organizations", text: "Pick the schools and teams near you whose fans can use your offers." },
  { title: "Publish an offer", text: "Set your commission and any cashback fans get back after paying." },
  {
    title: "Fans pay with a linked card",
    text: "Each purchase is tracked automatically. Commission is charged once it reaches $100, or at month end; cashback purchase by purchase.",
  },
];

// Publish / resume blockers fixed on the Billing tab (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.7): no automatic
// payment under the current terms, or offers paused by a failed commission payment.
export const BILLING_ISSUES: ReadonlySet<string> = new Set(["AUTOPAY_REQUIRED", "BILLING_HOLD"]);

// The stat cards' value bars.
export const STAT_TINTS = ["#3d6f3e", "#3d5194", "#5e4277", "#7a4a2e", "#2e6a6a"];

// What an offer applies to, in our words: these replace the API's scope labels ("Whole store" / "One product").
// Since 9 Dec 2026 an offer is for the whole store only (card purchases don't show what was bought); Product
// level is kept for older versions.
export const SCOPE_LABELS: Record<OfferScope, string> = {
  STORE: "Entire transaction",
  PRODUCT: "Product level",
};

// 800 → "8%", 850 → "8.5%".
export const percentOf = (bps: number) => `${Number((bps / 100).toFixed(2))}%`;

// "$5.00" style amounts for whole dollars too.
export const centsLabel = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

// The fan benefit as cashback, in our words: the API still labels the types "Percent off" / "Amount off", but
// since 9 Dec 2026 the merchant pays the fan that amount back after each card purchase. Other benefit and none
// pay no cashback (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §5).
export const BENEFIT_LABELS: Record<OfferBenefitType, string> = {
  NONE: "No cashback",
  PERCENT_OFF: "Percent back",
  AMOUNT_OFF: "Amount back",
  OTHER: "Other benefit (no cashback)",
};

// What a fan gets, in words ("10% back", "$5.00 back", the store's own text, or nothing).
export function benefitText(version: Pick<
  OfferVersion,
  "benefitType" | "benefitPercentBps" | "benefitAmountCents" | "fanBenefit"
>): string {
  const type: OfferBenefitType = version.benefitType;
  if (type === "PERCENT_OFF" && version.benefitPercentBps !== null) return `${percentOf(version.benefitPercentBps)} back`;
  if (type === "AMOUNT_OFF" && version.benefitAmountCents !== null) return `${centsLabel(version.benefitAmountCents)} back`;
  if (type === "OTHER" && version.fanBenefit) return version.fanBenefit;
  return "No cashback";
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
