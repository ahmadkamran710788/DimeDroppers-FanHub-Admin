// Display constants and formats shared by the Buy Tickets screens (Figma 10.1–10.4).
import { venueDate, venueTime, venueZone } from "@/components/organization/schedule/game-date";
import type { GameTicketStatus, TicketCampaignStatus, TicketGame } from "@/utils/types/tickets";

export const HOME_AWAY_LABEL: Record<"home" | "away" | "neutral", string> = {
  home: "Home",
  away: "Away",
  neutral: "Neutral",
};

// Figma's "Home / Away" dots (#05df72 home, #8e51ff away); neutral keeps the Schedule legend's teal.
export const HOME_AWAY_COLOR: Record<"home" | "away" | "neutral", string> = {
  home: "bg-green-400",
  away: "bg-violet-500",
  neutral: "bg-teal-400",
};

// A Figma "Chip" / "Status chip": its fill and its text (24px tall, Inter Medium 14/16, via StatusPill).
export interface Chip {
  label: string;
  color: string;
  text: string;
}

// Figma's chips are Inter Medium 14/16 (StatusPill's default is 12px).
export const CHIP_TEXT = "text-sm leading-4";

// Solid green chip ("On sale", a campaign's "Active") with navy text.
const GREEN = { color: "bg-[#65c162]", text: `${CHIP_TEXT} text-[#0b1c2d]` };

// Grey chip ("Not on sale", an inactive campaign).
const MUTED = { color: "bg-[#ffffff1a]", text: `${CHIP_TEXT} text-[#cccccc]` };

// Fainter grey chip ("Ended").
const ENDED = { color: "bg-[#ffffff1f]", text: `${CHIP_TEXT} text-[#ffffffb3]` };

// The games table's Tickets column (10.1).
export const TICKET_CHIP: Record<GameTicketStatus, Chip> = {
  ON_SALE: { label: "On sale", ...GREEN },
  NOT_ON_SALE: { label: "Not on sale", ...MUTED },
  ENDED: { label: "Ended", ...ENDED },
};

// Not in Figma: a cancelled game, in the red of External Links' "Connection failed".
export const CANCELLED_CHIP: Chip = { label: "Cancelled", color: "bg-[#f24d4d33]", text: `${CHIP_TEXT} text-[#ff8080]` };

// A campaign's status (10.1 shows "Active"; the others follow the grey chips).
export const CAMPAIGN_CHIP: Record<TicketCampaignStatus, Chip> = {
  ACTIVE: { label: "Active", ...GREEN },
  INACTIVE: { label: "Inactive", ...MUTED },
  ENDED: { label: "Ended", ...ENDED },
};

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

// Games read in the venue's own time, as on Schedule: "Thu, Jan 8, 2026" and "4:00 PM ET".
export const gameDay = (g: { start: string }, withYear = true) =>
  venueDate(g).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(withYear && { year: "numeric" }),
    timeZone: "UTC",
  });
export const gameTime = (g: TicketGame & { timezone?: string | null }, withZone = true) => {
  const zone = withZone ? venueZone(g) : null;
  return zone ? `${venueTime(g)} ${zone}` : venueTime(g);
};

// "Dec 17": a game's short date in the order lines.
export const gameShortDay = (g: { start: string }) =>
  venueDate(g).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

// "vs Sparks", else the game's own title.
export const gameName = (g: { opponent: string | null; title: string }) => (g.opponent ? `vs ${g.opponent}` : g.title);
