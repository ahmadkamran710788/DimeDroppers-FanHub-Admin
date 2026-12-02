import type { RadioCardOption } from "@/components/common/radio-cards";
import type { Tone } from "@/components/sponsor/affiliate-program/styles";
import type {
  MerchantAssociationStatus,
  OrgApprovalMode,
  OrgParticipationStatus,
} from "@/utils/types/affiliate-program";

// The organisation side of the Affiliate Program (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2).

export const APPROVAL_OPTIONS: RadioCardOption<OrgApprovalMode>[] = [
  {
    value: "AUTO_ACCEPT",
    label: "Accept automatically",
    description: "A merchant that adds your organization is active at once.",
  },
  {
    value: "ORGANIZATION_APPROVAL",
    label: "Approve each merchant",
    description: "You approve or decline each request. A request you don't answer expires.",
  },
];

export const PARTICIPATION_TONE: Record<OrgParticipationStatus, Tone> = {
  ACTIVE: "green",
  INACTIVE: "amber",
  SUSPENDED: "red",
  PENDING: "grey",
};

export type MerchantFilter = "all" | MerchantAssociationStatus;

// The Merchants tab's status filters (the school panel's tabs in the doc's §4).
export const MERCHANT_FILTERS: { value: MerchantFilter; label: string }[] = [
  { value: "PENDING_APPROVAL", label: "Waiting" },
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Paused" },
  { value: "DECLINED", label: "Declined" },
  { value: "EXPIRED", label: "Expired" },
  { value: "REMOVED", label: "Removed" },
  { value: "all", label: "All" },
];
