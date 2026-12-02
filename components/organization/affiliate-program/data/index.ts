import type { MerchantAssociationStatus } from "@/utils/types/affiliate-program";

// The organisation side of the Affiliate Program (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §3), read only.

export type MerchantFilter = "all" | MerchantAssociationStatus;

// The Merchants list's status filters: merchants add the organization at once, so a link is only ever active
// or removed now.
export const MERCHANT_FILTERS: { value: MerchantFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "REMOVED", label: "Removed" },
];
