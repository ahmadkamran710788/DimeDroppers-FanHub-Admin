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

// A Figma "Chip" / "Status chip": its fill and its text colour (24px tall, Inter Medium 12/16, via StatusPill).
export interface Chip {
  label: string;
  color: string;
  text: string;
}

// Grey chip ("Not on sale", "Ended").
const MUTED = { color: "bg-[#ffffff1a]", text: "text-[#cccccc]" };

// The games table's Tickets column (10.1).
export const TICKET_CHIP: Record<GameTicketStatus, Chip> = {
  ON_SALE: { label: "On sale", color: "bg-[#4d8cff2e]", text: "text-[#99bfff]" },
  NOT_ON_SALE: { label: "Not on sale", ...MUTED },
  ENDED: { label: "Ended", ...MUTED },
};

// Not in Figma: a cancelled game, in the red of External Links' "Connection failed".
export const CANCELLED_CHIP: Chip = { label: "Cancelled", color: "bg-[#f24d4d33]", text: "text-[#ff8080]" };

// A campaign card's status (10.1 shows "Active"; the others follow the muted chip).
export const CAMPAIGN_CHIP: Record<TicketCampaignStatus, Chip> = {
  ACTIVE: { label: "Active", color: "bg-[#33cc7333]", text: "text-[#73e599]" },
  INACTIVE: { label: "Inactive", ...MUTED },
  ENDED: { label: "Ended", ...MUTED },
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
