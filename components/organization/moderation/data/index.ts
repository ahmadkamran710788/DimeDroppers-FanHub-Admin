import type { FanWallModeration, FanWallModerationSeverity, FanWallModerationStatus } from "@/utils/types/fan-wall";

// A status chip: its label, fill and text colour (the chips of Buy Tickets / External Links).
export interface Chip {
  label: string;
  color: string;
  text: string;
}

// A Fan Wall photo that isn't plainly on the wall, and what the org is told about it (FANHUB_MODERATION_ADMIN.md §8).
export type ModeratedPhotoStatus = Exclude<FanWallModerationStatus, "VISIBLE">;

export const PHOTO_STATUS: Record<ModeratedPhotoStatus, Chip & { note: string }> = {
  PENDING: {
    label: "Photo check",
    color: "bg-[#4d8cff2e]",
    text: "text-[#99bfff]",
    note: "Waiting for the automatic photo check. It goes live once the check passes.",
  },
  HIDDEN: {
    label: "Hidden",
    color: "bg-[#f5a82e33]",
    text: "text-[#ffc766]",
    note: "Hidden after reports, waiting for Fan Hub moderation. It may come back if the reports are dismissed.",
  },
  REMOVED: {
    label: "Removed",
    color: "bg-[#f24d4d33]",
    text: "text-[#ff8080]",
    note: "Removed by Fan Hub moderation.",
  },
};

// The reason badge's colours by how serious the top reason is (CRITICAL red).
export const SEVERITY_CHIP: Record<FanWallModerationSeverity, Omit<Chip, "label">> = {
  CRITICAL: { color: "bg-[#f24d4d33]", text: "text-[#ff8080]" },
  HIGH: { color: "bg-[#f5a82e33]", text: "text-[#ffc766]" },
  NORMAL: { color: "bg-[#ffffff1a]", text: "text-[#cccccc]" },
  LOW: { color: "bg-[#ffffff1a]", text: "text-[#cccccc]" },
};

// Why a photo was hidden or reported, as a badge. A hidden or removed post with no known reason reads "Hidden by
// moderation"; null when the backend sent no reason (older backend, or never reported).
export function reasonChip(moderation: FanWallModeration | null | undefined): Chip | null {
  if (!moderation) return null;
  const chip = SEVERITY_CHIP[moderation.severity] ?? SEVERITY_CHIP.NORMAL;
  if (moderation.topReasonLabel) return { label: moderation.topReasonLabel, ...chip };
  if (moderation.status === "HIDDEN" || moderation.status === "REMOVED") return { label: "Hidden by moderation", ...chip };
  return null;
}

export const PHOTO_FILTERS = [
  { label: "All statuses", value: "" },
  { label: "Photo check", value: "PENDING" },
  { label: "Hidden", value: "HIDDEN" },
  { label: "Removed", value: "REMOVED" },
] as const;

// The review note the backend writes on a fan's waiting requests when Fan Hub moderation takes them off a role (§5, §9).
export const MODERATION_NOTE = "Removed by Fan Hub moderation";

// A scorekeeper or videographer row: the fan lost pool access, or a game request was turned down by moderation.
export type StaffKind = "POOL" | "REQUEST";

export const STAFF_STATUS: Record<StaffKind, Chip> = {
  POOL: { label: "Revoked", color: "bg-[#f24d4d33]", text: "text-[#ff8080]" },
  REQUEST: { label: "Request rejected", color: "bg-[#ffffff1a]", text: "text-[#cccccc]" },
};

export const STAFF_FILTERS = [
  { label: "All", value: "" },
  { label: "Revoked from pool", value: "POOL" },
  { label: "Requests rejected", value: "REQUEST" },
] as const;

export type StaffRole = "Scorekeeper" | "Videographer";

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
