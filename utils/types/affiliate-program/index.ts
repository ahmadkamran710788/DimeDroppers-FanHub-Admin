// The Affiliate Program (the backend's merchant program): the data[0] shapes of
// docs/endpoints/FANHUB_MERCHANT_*_FRONTEND.md, named as in those docs. Money is integer cents, percentages are
// basis points (1% = 100), dates are ISO strings.
import type { LegalSection } from "@/utils/types/sponsor-profile";
import type { FilterOption } from "@/utils/types/sponsor-packages";

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paged<T> {
  items: T[];
  pagination: Pagination;
}

// A list with per-status counts for the whole account (missing = 0).
export interface CountedPage<T, K extends string = string> extends Paged<T> {
  counts: Partial<Record<K, number>>;
}

// A legal text with sections (merchant agreement, autopay terms).
export interface MerchantLegalText {
  title: string;
  version: string;
  effectiveDate: string;
  sections: LegalSection[];
}

// ── Phase 1: program, agreement, locations (FANHUB_MERCHANT_PROGRAM_FRONTEND.md) ──

export type MerchantProgramStatus = "ACTIVE" | "SUSPENDED" | "CANCELLED";

export interface MerchantProgram {
  id: string;
  status: MerchantProgramStatus;
  statusLabel: string;
  legalName: string | null;
  website: string | null;
  statusChangedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface MerchantAgreementSummary {
  title: string;
  currentVersion: string;
  effectiveDate: string;
  acceptedVersion: string | null;
  acceptedAt: string | null;
  needsAcceptance: boolean;
}

export interface MerchantLocationCounts {
  total: number;
  active: number;
}

export interface MerchantOverview {
  joined: boolean;
  brand: { id: string; name: string };
  program: MerchantProgram | null;
  agreement: MerchantAgreementSummary;
  locationCounts: MerchantLocationCounts;
}

export interface MerchantLocation {
  id: string;
  name: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  source: "MANUAL" | "AI";
  sourceUrl: string | null;
  isMain: boolean;
  fetchRunId: string | null;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  merchant: {
    id: string;
    isActive: boolean;
    timezone: string | null;
    verificationFlags: string[];
    // Card-linked purchases (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §4). Optional: a backend from before
    // 9 Dec 2026 leaves them out, and the store then shows no card details.
    cardTracking?: CardTracking;
    cardVerification?: CardVerification;
  } | null;
}

// ── Card-linked purchases: merchant IDs and store verification (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §4) ──

export type CardScheme = "VISA" | "MASTERCARD" | "AMEX";
export type MidStatus = "SUBMITTED" | "ONBOARDED" | "REJECTED";
export type StoreVerificationStatus =
  | "NO_MIDS"
  | "MIDS_PENDING"
  | "MID_REJECTED"
  | "AWAITING_TEST_PURCHASE"
  | "VERIFIED";

export interface StoreMid {
  scheme: CardScheme;
  schemeLabel: string;
  mid: string;
  // The Visa store ID or the Mastercard location ID; null for Amex.
  schemeLocationId: string | null;
  status: MidStatus;
  statusLabel: string;
  // Why it was not accepted; on a SUBMITTED one, why it could not be sent yet (it is tried again every hour).
  error: string | null;
}

// The store's registration with the card networks by address (secondary detail).
export interface CardTracking {
  status: "NOT_STARTED" | "PENDING" | "ACTIVE" | "INACTIVE" | "FAILED";
  label: string;
}

// What the merchant acts on: add merchant IDs, wait for them, fix a rejected one, or make the test purchase.
export interface CardVerification {
  status: StoreVerificationStatus;
  label: string;
  verifiedAt: string | null;
  mids: StoreMid[];
}

// PUT /locations/:id/mids: only the schemes being set; null removes one, a scheme left out is unchanged.
export interface SaveMidsBody {
  visa?: { vmid: string; storeId?: string | null } | null;
  mastercard?: { mid: string; locationId: string } | null;
  amex?: { seNumber: string } | null;
}

export interface MerchantLocationList extends Paged<MerchantLocation> {
  counts: MerchantLocationCounts;
}

// ── Organizations (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md) ──
// Since 2 Dec 2026 a merchant adds any organization at once (no approval), so only ACTIVE and REMOVED links
// happen now; the other values can still come back on older links.

export type MerchantAssociationStatus =
  | "PENDING_APPROVAL"
  | "ACTIVE"
  | "DECLINED"
  | "EXPIRED"
  | "REMOVED"
  | "SUSPENDED";
export type OrganizationTypeCode = "SCHOOL" | "TOURNAMENT" | "CLUB_TEAM" | "LEAGUE";
export type OrgSearchSort = "NEAREST" | "NAME" | "FAN_REACH";

export interface MerchantSplit {
  ruleCode: string;
  ruleVersion: string;
  orgShareBps: number;
  dimeShareBps: number;
  orgSharePercent: number;
  dimeSharePercent: number;
}

// The organisation panel's overview (read only).
export interface OrgMerchantOverview {
  organization: { id: string; name: string | null };
  merchantCounts: { active: number; total: number };
  share: MerchantSplit;
}

interface AssociationBase {
  id: string;
  status: MerchantAssociationStatus;
  statusLabel: string;
  requestedAt: string;
  expiresAt: string | null;
  decidedAt: string | null;
  declineReason: string | null;
  removedAt: string | null;
  removedReason: string | null;
  statusChangedAt: string;
}

export interface SchoolMerchantRow extends AssociationBase {
  merchant: {
    programId: string;
    brandName: string;
    legalName: string | null;
    website: string | null;
    logoUrl: string | null;
    categories: string[];
  };
}

export interface OrgSummary {
  schoolId: string;
  name: string | null;
  city: string | null;
  state: string | null;
  organizationType: string | null;
  logoUrl: string | null;
}

export interface MerchantOrganizationRow extends AssociationBase {
  organization: OrgSummary;
}

// GET /organizations/filters: the choices for Find Organizations.
export interface MerchantOrgFilters {
  sorts: FilterOption[];
  radiusOptions: number[];
  radiusDefaultMiles: number;
  radiusMaxMiles: number;
  sports: FilterOption[];
  genders: FilterOption[];
  organizationTypes: FilterOption[];
}

// One of the merchant's stores within the radius of an organization.
export interface NearStore {
  merchantLocationId: string | null;
  sponsorLocationId: string;
  name: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  distanceMiles: number;
}

export interface OrgSearchItem extends OrgSummary {
  organizationTypeCode: OrganizationTypeCode;
  organizationTypeLabel: string;
  distanceMiles: number | null;
  nearStores: NearStore[];
  nearStoreCount: number;
  fanReach: number;
  // The merchant's link with the organization; a REMOVED one can be added again.
  link: { associationId: string; status: MerchantAssociationStatus; statusLabel: string } | null;
  // Linked and active.
  added: boolean;
}

export interface OrgSearchPage {
  items: OrgSearchItem[];
  centre: { latitude: number; longitude: number; label: string; radiusMiles: number } | null;
  stores: (Omit<NearStore, "distanceMiles"> & { latitude: number; longitude: number })[] | null;
  radiusMiles: number | null;
  state: { code: string; name: string } | null;
  sort: OrgSearchSort;
  pagination: Pagination;
}

// ── Phase 3: offers (FANHUB_MERCHANT_OFFERS_FRONTEND.md) ──

export type OfferStatus = "DRAFT" | "PUBLISHED" | "PAUSED" | "EXPIRED" | "ARCHIVED";
export type OfferScope = "STORE" | "PRODUCT";
export type OfferBenefitType = "NONE" | "PERCENT_OFF" | "AMOUNT_OFF" | "OTHER";

export interface OfferVersionLocation {
  merchantLocationId: string | null;
  sponsorLocationId: string | null;
  isActive: boolean;
  name: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  timezone: string | null;
}

export interface OfferVersionOrganization {
  associationId: string;
  schoolId: string;
  schoolName: string | null;
  associationStatus: MerchantAssociationStatus;
}

export interface OfferVersion {
  id: string;
  versionNo: number;
  state: "DRAFT" | "PUBLISHED" | "SUPERSEDED";
  title: string;
  shortDescription: string | null;
  scope: OfferScope;
  scopeLabel: string;
  productName: string | null;
  benefitType: OfferBenefitType;
  benefitLabel: string;
  benefitPercentBps: number | null;
  benefitAmountCents: number | null;
  fanBenefit: string | null;
  legalDisclosure: string | null;
  commissionRateBps: number;
  rateRuleVersion: string | null;
  eligibleBasis: "NET_PRETAX_PRETIP";
  minimumPurchaseCents: number | null;
  exclusions: string | null;
  receiptWindowDays: number;
  maxApprovedClaims: number | null;
  startsAt: string;
  endsAt: string | null;
  timezone: string;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  contentAttestedAt: string | null;
  createdAt: string;
  updatedAt: string;
  locations: OfferVersionLocation[];
  organizations: OfferVersionOrganization[];
}

export interface Offer {
  id: string;
  status: OfferStatus;
  statusLabel: string;
  kind: "STANDARD" | "SPECIAL";
  publishedAt: string | null;
  pausedAt: string | null;
  archivedAt: string | null;
  statusChangedAt: string;
  createdAt: string;
  updatedAt: string;
  live: OfferVersion | null;
  draft: OfferVersion | null;
}

export interface OfferIssue {
  code: string;
  message: string;
  path?: string;
}

export interface OfferPreflight {
  ready: boolean;
  issues: OfferIssue[];
}

export interface OfferOptions {
  rateBand: { ruleCode: string; ruleVersion: string; minBps: number; maxBps: number };
  scopes: { value: OfferScope; label: string }[];
  benefitTypes: { value: OfferBenefitType; label: string }[];
  receiptWindowDays: { default: number; min: number; max: number };
  limits: {
    titleMax: number;
    shortDescriptionMax: number;
    productNameMax: number;
    fanBenefitMax: number;
    legalDisclosureMax: number;
    exclusionsMax: number;
    locationsPerOfferMax: number;
    organizationsPerOfferMax: number;
  };
}

// The create / edit-draft body. On PATCH every field is optional and null clears an optional one. Since 9 Dec 2026
// the scope is always STORE, and the product and receipt window are no longer sent.
export interface OfferForm {
  title: string;
  shortDescription?: string | null;
  scope?: OfferScope;
  benefitType?: OfferBenefitType;
  benefitPercentBps?: number | null;
  benefitAmountCents?: number | null;
  fanBenefit?: string | null;
  legalDisclosure?: string | null;
  exclusions?: string | null;
  commissionRateBps: number;
  minimumPurchaseCents?: number | null;
  maxApprovedClaims?: number | null;
  startsAt: string;
  endsAt?: string | null;
  timezone?: string;
  sponsorLocationIds?: string[];
  // The organizations by id; each one is added to the merchant at once. Sent together with associationIds
  // (or alone) it replaces the draft's organizations.
  associationIds?: string[];
  schoolIds?: string[];
}

// ── Card purchases (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §6), in place of QR codes and receipts ──

// NEEDS_SCHOOL (since 11 Dec 2026): the fan follows two or more organizations on the offer and is choosing one in the
// app. Nothing is charged yet; it becomes CREDITED (or SKIPPED) within 7 days, and offer and organization are null
// until then. Shown like PENDING; the status filter doesn't take it, so it only shows under All.
export type CardPurchaseStatus = "PENDING" | "CLEARED" | "NEEDS_SCHOOL" | "CREDITED" | "SKIPPED" | "REFUNDED";
export type CashbackStatus = "HELD" | "CHARGING" | "SENT";
export type CashbackHoldReason =
  | "QUEUED"
  | "NO_PAYOUT_ACCOUNT"
  | "PAYOUT_ACCOUNT_NOT_READY"
  | "FEES_EXCEED_CASHBACK"
  | "NO_MERCHANT_PAYMENT_METHOD"
  | "MERCHANT_CHARGE_FAILED";

// One purchase a fan made with a linked card at one of the merchant's stores. No fan or card details.
export interface CardPurchase {
  id: string;
  purchaseAt: string;
  store: {
    sponsorLocationId: string;
    name: string | null;
    city: string | null;
    state: string | null;
  } | null;
  amountCents: number;
  refundedCents: number;
  currency: string;
  status: CardPurchaseStatus;
  statusLabel: string;
  skipReason: string | null;
  skipReasonLabel: string | null;
  // null until the purchase is credited to an offer (pending, cleared and skipped ones have none).
  offer: { id: string; title: string } | null;
  organization: { id: string; name: string | null } | null;
  commission: {
    rateBps: number | null;
    accruedCents: number;
    reversedCents: number;
    netCents: number;
  };
  // null when the offer gives no cashback.
  cashback: {
    amountCents: number;
    status: CashbackStatus;
    statusLabel: string;
    holdReason: CashbackHoldReason | null;
    holdReasonLabel: string | null;
    chargedAt: string | null;
  } | null;
}

export interface CardPurchasePage extends Paged<CardPurchase> {
  // Over every purchase the filter matches, not only this page.
  summary: { purchaseCount: number; amountCents: number; refundedCents: number };
}

// ── Phase 6: statements (FANHUB_MERCHANT_STATEMENTS_FRONTEND.md) ──

export type StatementStatus =
  | "OPEN"
  | "IN_REVIEW"
  | "FINALIZED"
  | "INVOICED"
  | "PARTIALLY_PAID"
  | "PAID"
  | "OVERDUE";
export interface MerchantStatement {
  id: string;
  periodStart: string;
  // Exclusive: the month is periodStart's, in UTC.
  periodEnd: string;
  status: StatementStatus;
  statusLabel: string;
  isCurrent: boolean;
  currency: string;
  grossCents: number;
  reversalsCents: number;
  netCents: number;
  entryCount: number;
  reviewEndsAt: string | null;
  finalizedAt: string | null;
}

export interface MerchantStatementDetail extends MerchantStatement {
  bySchool: {
    school: { id: string; name: string | null };
    grossCents: number;
    reversalsCents: number;
    netCents: number;
    entryCount: number;
  }[];
  // Phase 7: the invoice issued for it; null before it's issued or when there is nothing to bill.
  invoice: MerchantInvoice | null;
}

export interface MerchantLedgerEntry {
  id: string;
  type: "COMMISSION_ACCRUED" | "COMMISSION_REVERSED";
  typeLabel: string;
  occurredAt: string;
  eligibleCents: number;
  grossCents: number;
  commissionRateBps: number;
  reasonCode: string | null;
  reasonLabel: string | null;
  message: string | null;
  // The claim the entry belongs to (still called receipt by the API). A card purchase's claim has no receipt
  // number; its receipt can no longer be opened (the receipt routes answer 410).
  receipt: {
    id: string;
    receiptNumber: string | null;
    purchaseAt: string;
    offer: { id: string; title: string; productName: string | null };
    school: { id: string; name: string | null };
  };
}

// ── Phase 7: billing (FANHUB_MERCHANT_BILLING_FRONTEND.md) ──

export type InvoiceStatus =
  | "CREATING"
  | "OPEN"
  | "PAYMENT_FAILED"
  | "PAID"
  | "VOID"
  | "UNCOLLECTIBLE"
  | "SETTLED_BY_CREDIT";
export type CollectionMethod = "CHARGE_AUTOMATICALLY" | "SEND_INVOICE" | "CREDIT";

export interface AutopayMethod {
  id: string;
  type: "CARD" | "US_BANK_ACCOUNT";
  label: string;
  isUsable: boolean;
}

// Why the merchant's offers are paused for billing (§2.5).
export type BillingHoldReason = "PAYMENT_FAILED" | "ACTION_REQUIRED" | "NO_PAYMENT_METHOD" | "UNCOLLECTIBLE";

export interface MerchantBilling {
  // Billing hold: a commission payment failed, so every live offer is paused until nothing is left unpaid.
  hold: {
    active: boolean;
    since: string | null;
    // The invoice to pay (GET /invoices/:id for its hostedInvoiceUrl).
    invoiceId: string | null;
    reason: BillingHoldReason | null;
    message: string | null;
  };
  // Progress towards the next automatic charge: the running statement is charged once it reaches limitCents.
  // null from a backend without the $100 automatic charge yet (normalizeBilling).
  autoCharge: { limitCents: number; unbilledCents: number; remainingCents: number } | null;
  autopay: {
    enabled: boolean;
    method: AutopayMethod | null;
    consentVersion: string | null;
    consentAt: string | null;
    termsVersion: string;
    needsNewConsent: boolean;
    // Automatic payment can't be turned off any more (DELETE answers 410).
    required: true;
  };
  eligibleMethods: AutopayMethod[];
  balance: {
    currency: string;
    openCents: number;
    overdueCents: number;
    creditCents: number;
    openInvoiceCount: number;
    overdueInvoiceCount: number;
  };
  daysUntilDue: number;
}

export interface MerchantInvoice {
  id: string;
  statementId: string;
  period: { start: string; end: string };
  status: InvoiceStatus;
  statusLabel: string;
  isOverdue: boolean;
  // Try again is allowed (payment failed, unpaid, or issued without a method): POST /invoices/:id/retry.
  canRetry: boolean;
  collectionMethod: CollectionMethod;
  collectionLabel: string;
  currency: string;
  statementNetCents: number;
  creditAppliedCents: number;
  processingFeeCents: number;
  amountDueCents: number;
  amountPaidCents: number;
  number: string | null;
  hostedInvoiceUrl: string | null;
  invoicePdfUrl: string | null;
  paymentMethod: AutopayMethod | null;
  dueAt: string;
  finalizedAt: string | null;
  paidAt: string | null;
  attemptCount: number;
  lastPaymentError: string | null;
  createdAt: string;
}
