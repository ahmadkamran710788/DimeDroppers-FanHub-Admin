// Sponsor Merchant Program: organizations a merchant gives back to, their members' receipts, and the monthly
// giveback paid to Dime. There is no API yet; these shapes are the panel's own, and all money is in cents (as
// in the sponsor payments API).

// A receipt waits for the merchant to check it, then counts (verified) or doesn't (rejected).
export type ReceiptStatus = "REVIEW" | "VERIFIED" | "REJECTED";

// Who uploaded a receipt, as the organization knows them.
export type MemberRole = "Parent" | "Coach" | "Player";

// An organization the merchant gives back to, with its own QR code.
export interface MerchantOrg {
  id: string;
  name: string;
  // The name on the QR sign ("Support Twin Lakes").
  shortName: string;
  initials: string;
  // The shield's fill and trim, until organizations' own logos come from the API.
  color: string;
  trim: string;
  logoUrl?: string | null;
  // The share of each verified purchase given back, in percent.
  ratePercent: number;
  // The code printed under the QR code.
  code: string;
  // Where the QR code leads: the page a member uploads a receipt on.
  uploadUrl: string;
}

// An organization near the merchant that can be linked.
export type MerchantCandidate = Omit<MerchantOrg, "ratePercent">;

// A member's receipt from one of the merchant's stores.
export interface MerchantReceipt {
  id: string;
  orgId: string;
  memberName: string;
  memberRole: MemberRole;
  storeName: string;
  // yyyy-mm-dd.
  purchasedOn: string;
  totalCents: number;
  status: ReceiptStatus;
  // Why it was rejected, shown under the status.
  rejectReason?: string;
}

// A past month's giveback paid to Dime.
export interface MerchantPayment {
  id: string;
  // yyyy-mm.
  period: string;
  // yyyy-mm-dd.
  paidOn: string;
  receiptCount: number;
  amountCents: number;
}
