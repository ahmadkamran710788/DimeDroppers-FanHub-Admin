import type { PlacementStatus, PlacementStoppedBy, TemplatePlacement } from "@/utils/types/engagement-templates";

// The Templates page's tabs: the published templates, the sponsor's saved designs, where they run.
export const TEMPLATES_TABS = ["gallery", "designs", "live"] as const;
export type TemplatesTab = (typeof TEMPLATES_TABS)[number];
export const TEMPLATES_TAB_LABELS: Record<TemplatesTab, string> = { gallery: "Gallery", designs: "My designs", live: "Live" };

// The gallery's group chips ("" is every group).
export const GROUP_CHIPS = [
  { value: "", label: "All" },
  { value: "CHALLENGE", label: "Challenges" },
  { value: "QUEST", label: "Quests" },
  { value: "PREDICTION", label: "Predictions" },
  { value: "VOTING", label: "Voting" },
] as const;
export type GroupChip = (typeof GROUP_CHIPS)[number]["value"];

// The Live tab's status chips ("" is every status).
export const STATUS_CHIPS = [
  { value: "", label: "All" },
  { value: "LIVE", label: "Live" },
  { value: "STOPPED", label: "Stopped" },
  { value: "ENDED", label: "Finished" },
] as const satisfies readonly { value: PlacementStatus | ""; label: string }[];
export type StatusChip = (typeof STATUS_CHIPS)[number]["value"];

// What a placement's status says (the doc's table): who stopped it, or that it finished.
const STOPPED_BY: Record<PlacementStoppedBy, string> = {
  SPONSOR: "Stopped by you",
  ORGANISATION: "Switched off by the organisation",
  SUPER_ADMIN: "Switched off by Dime Droppers",
  SYSTEM: "The package is no longer active",
};
export function placementLabel(p: Pick<TemplatePlacement, "status" | "stoppedBy">) {
  if (p.status === "LIVE") return "Live";
  if (p.status === "ENDED") return "Finished";
  return p.stoppedBy ? STOPPED_BY[p.stoppedBy] : "Stopped";
}
export const PLACEMENT_COLOR: Record<PlacementStatus, string> = { LIVE: "#2ecc71", STOPPED: "#f5a623", ENDED: "#8a8a8a" };

// A date as "Jan 31, 2027".
export const shortDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");

// The sports a template can be for (the backend's list; the gallery's sport filter also returns Multisport).
export const TEMPLATE_SPORTS = ["Baseball", "Basketball", "Badminton", "Cheer", "Cross Country", "Field Hockey", "Flag Football", "Football", "Ice Hockey", "Lacrosse", "Multisport", "Soccer", "Softball", "Swimming", "Tennis", "Track and Field", "Volleyball", "Water Polo", "Wrestling"];

// A group's name on a card ("CHALLENGE" → "Challenge").
export const GROUP_NAME: Record<string, string> = { CHALLENGE: "Challenge", QUEST: "Quest", PREDICTION: "Prediction", VOTING: "Voting" };
