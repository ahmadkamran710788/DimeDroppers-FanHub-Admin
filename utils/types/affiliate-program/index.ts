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
  } | null;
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

// The create / edit-draft body. On PATCH every field is optional and null clears an optional one.
export interface OfferForm {
  title: string;
  shortDescription?: string | null;
  scope?: OfferScope;
  productName?: string | null;
  benefitType?: OfferBenefitType;
  benefitPercentBps?: number | null;
  benefitAmountCents?: number | null;
  fanBenefit?: string | null;
  legalDisclosure?: string | null;
  exclusions?: string | null;
  commissionRateBps: number;
  minimumPurchaseCents?: number | null;
  receiptWindowDays?: number;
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

// ── Phase 4: QR codes (FANHUB_MERCHANT_QR_CLAIMS_FRONTEND.md §3) ──

export interface MerchantQrCode {
  id: string;
  offerId: string;
  status: "ACTIVE" | "REVOKED";
  statusLabel: string;
  qrVersion: number;
  // null for a revoked code, and while the backend's QR address isn't set.
  link: string | null;
  location: {
    merchantLocationId: string;
    sponsorLocationId: string;
    name: string | null;
    city: string | null;
    state: string | null;
  } | null;
  revokedAt: string | null;
  revokedReason: string | null;
  scanCount: number;
  claimCount: number;
  createdAt: string;
}

// ── Phase 5: receipts (FANHUB_MERCHANT_RECEIPTS_FRONTEND.md) ──

export type ClaimStatus =
  | "PENDING_MERCHANT"
  | "RISK_HOLD"
  | "INFO_REQUESTED"
  | "APPROVED"
  | "ADJUSTED_APPROVED"
  | "REJECTED"
  | "WITHDRAWN";
export type ReceiptTab = "TO_REVIEW" | "WAITING_ON_FAN" | "DECIDED" | "ALL";
export type ReviewAction = "APPROVE" | "REJECT" | "REQUEST_INFO";

export interface MerchantReceiptRow {
  id: string;
  status: ClaimStatus;
  statusLabel: string;
  tab: ReceiptTab;
  purchaseAt: string;
  submittedAt: string;
  reviewDueAt: string;
  isOverdue: boolean;
  isDueSoon: boolean;
  receiptTotalCents: number;
  subtotalCents: number | null;
  receiptNumber: string | null;
  approvedEligibleCents: number | null;
  needsCloserLook: boolean;
  riskFlags: { code: string; label: string }[];
  offer: { id: string; title: string; productName: string | null };
  store: { name: string | null; city: string | null; state: string | null };
  school: { id: string; name: string | null };
  fan: { displayName: string };
}

// Phase 6: the commission recorded on an approved receipt.
export interface ReceiptCommission {
  accruedCents: number;
  reversedCents: number;
  netCents: number;
  remainingEligibleCents: number;
  canReverse: boolean;
}

export type ReceiptHistoryType =
  | "SUBMITTED"
  | "APPROVED"
  | "ADJUSTED_APPROVED"
  | "REJECTED"
  | "INFO_REQUESTED"
  | "FAN_RESPONDED"
  | "WITHDRAWN"
  | "INFO_EXPIRED"
  | "REVIEW_OVERDUE"
  | "REVERSED";

export interface MerchantReceiptDetail extends MerchantReceiptRow {
  notes: string | null;
  lockVersion: number;
  allowedActions: ReviewAction[];
  receipt: {
    version: number;
    url: string;
    expiresInSeconds: number;
    uploadedAt: string;
    versionCount: number;
  } | null;
  terms: {
    offerVersionNo: number;
    commissionRateBps: number;
    eligibleBasis: "NET_PRETAX_PRETIP";
    minimumPurchaseCents: number | null;
    receiptWindowDays: number;
  } | null;
  decision: {
    decidedAt: string | null;
    reasonCode: string | null;
    reasonLabel: string | null;
    message: string | null;
    infoRequestedAt: string | null;
    infoRequestMessage: string | null;
    infoDueAt: string | null;
  };
  possibleDuplicateOf: {
    id: string;
    status: ClaimStatus;
    statusLabel: string;
    receiptNumber: string | null;
    receiptTotalCents: number;
    purchaseAt: string;
    submittedAt: string;
  } | null;
  history: {
    type: ReceiptHistoryType;
    actor: "FAN" | "MERCHANT" | "SYSTEM";
    fromStatus: ClaimStatus | null;
    toStatus: ClaimStatus;
    eligibleCentsBefore: number | null;
    eligibleCentsAfter: number | null;
    reasonCode: string | null;
    reasonLabel: string | null;
    message: string | null;
    receiptVersion: number | null;
    createdAt: string;
  }[];
  commission: ReceiptCommission | null;
}

export type ReviewDecision =
  | { action: "APPROVE"; lockVersion: number; eligibleCents?: number; reasonCode?: string; message?: string | null }
  | { action: "REJECT"; lockVersion: number; reasonCode: string; message?: string | null }
  | { action: "REQUEST_INFO"; lockVersion: number; message: string };

// ── Phase 6: statements (FANHUB_MERCHANT_STATEMENTS_FRONTEND.md) ──

export type StatementStatus =
  | "OPEN"
  | "IN_REVIEW"
  | "FINALIZED"
  | "INVOICED"
  | "PARTIALLY_PAID"
  | "PAID"
  | "OVERDUE";
export type ReversalReason =
  | "FULL_RETURN"
  | "PARTIAL_RETURN"
  | "CHARGEBACK"
  | "VOIDED"
  | "APPROVED_IN_ERROR"
  | "OTHER";

export interface ReverseBody {
  lockVersion: number;
  reversedEligibleCents: number;
  reasonCode: ReversalReason;
  message?: string | null;
}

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
