import type { Campaign } from "@/utils/types/campaign";

export type CampaignStatusLabel = "Draft" | "Active" | "Ended" | "Cancelled";

// An ACTIVE campaign past its end date stays ACTIVE until a donation closes it; the panel shows it as ended.
export const campaignStatusLabel = (c: Campaign): CampaignStatusLabel =>
  c.status === "DRAFT"
    ? "Draft"
    : c.status === "CANCELLED"
      ? "Cancelled"
      : c.status === "ENDED" || c.isEnded
        ? "Ended"
        : "Active";

export const CAMPAIGN_STATUS_COLOR: Record<CampaignStatusLabel, string> = {
  Active: "bg-success",
  Draft: "bg-steel-blue",
  Ended: "bg-white/30",
  Cancelled: "bg-error/70",
};

// Figma's status chips (Fundraising 1379:10202): Active is the solid green pill with navy text, Ended the grey one.
// Draft and Cancelled aren't drawn; they take the same tinted recipe as the other pages' chips.
export const CAMPAIGN_STATUS_CHIP: Record<CampaignStatusLabel, { fill: string; text: string }> = {
  Active: { fill: "bg-[#65c162]", text: "text-[#0b1c2d]" },
  Ended: { fill: "bg-[#ffffff1f]", text: "text-[#ffffffb3]" },
  Draft: { fill: "bg-[#4f80ff2e]", text: "text-[#8fb0ff]" },
  Cancelled: { fill: "bg-[#f05c5c2e]", text: "text-[#ff9494]" },
};

// Game-day donation drives belong to the live scorekeeper flow, and cancelled campaigns are
// history only; neither is edited from the panel.
export const isCampaignEditable = (c: Campaign) => !c.scheduleEventId && c.status !== "CANCELLED";
