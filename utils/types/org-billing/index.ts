// Organisation billing: payout account, balance, earnings and withdrawals (FANHUB_ORG_BILLING_FRONTEND.md).

export type PayoutAccountStatus = "ONBOARDING" | "VERIFIED" | "RESTRICTED" | "DISABLED";
export type WithdrawalStatus = "REQUESTED" | "PROCESSING" | "PAID" | "FAILED";

export interface PayoutAccount {
  status: PayoutAccountStatus;
  statusLabel: string;
  detailsSubmitted: boolean;
  payoutsEnabled: boolean;
  bankName: string | null;
  bankLast4: string | null;
  requirementsDueCount: number;
  lastSyncedAt: string | null;
}

export interface OrgBillingInfo {
  // null = not set up yet.
  payoutAccount: PayoutAccount | null;
  canWithdraw: boolean;
  minimumWithdrawalCents: number;
  holdDays: number;
}

// ONBOARDING: Stripe's setup page (expires in minutes). DASHBOARD: the school's Express dashboard.
export interface PayoutLink {
  kind: "ONBOARDING" | "DASHBOARD";
  url: string;
  expiresAt: string | null;
}

export interface OrgBalance {
  currency: string;
  // Can be negative after reversals.
  availableCents: number;
  onHoldCents: number;
  // The school's share of commission merchants haven't paid yet; never withdrawable.
  expectedCents: number;
  inProgressCents: number;
  paidOutCents: number;
  nextAvailableAt: string | null;
  minimumWithdrawalCents: number;
  canWithdraw: boolean;
}

export interface OrgEarning {
  id: string;
  source: "MERCHANT_COMMISSION";
  merchantName: string;
  periodStart: string;
  commissionNetCents: number;
  // The school's share in basis points (6000 = 60%).
  orgShareBps: number;
  // Negative for a reversal.
  amountCents: number;
  currency: string;
  availableAt: string;
  isAvailable: boolean;
  createdAt: string;
}

export interface OrgWithdrawal {
  id: string;
  // Left the balance.
  amountCents: number;
  feeCents: number;
  // Reaches the bank.
  netAmountCents: number;
  currency: string;
  status: WithdrawalStatus;
  statusLabel: string;
  bankName: string | null;
  bankLast4: string | null;
  arrivalDate: string | null;
  paidAt: string | null;
  failedAt: string | null;
  failureMessage: string | null;
  createdAt: string;
}

export interface WithdrawalQuote {
  amountCents: number;
  payoutFeeCents: number;
  monthlyFeeCents: number;
  feeCents: number;
  netAmountCents: number;
  feeVersion: string;
  availableCents: number;
  minimumWithdrawalCents: number;
  canWithdraw: boolean;
}

// POST /withdrawals: a withdrawal, or (no ready payout account) a setup link instead.
export interface WithdrawResult {
  withdrawal: OrgWithdrawal | null;
  setup: PayoutLink | null;
  balance: OrgBalance;
}

export interface BillingPage<T> {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}
