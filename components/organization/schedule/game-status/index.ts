import type { GameStatusTagState } from "@/components/common/game-status-tag";
import { venueDayKey } from "@/components/organization/schedule/game-date";
import type { ScheduleItem } from "@/utils/types/schedule";

// Today as "YYYY-MM-DD" in the viewer's calendar (what "Upcoming" and "Past" are split on).
export function todayKey(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// Played: scorekeeping marked it final, or its day is over.
export function isGameCompleted(game: ScheduleItem, today = todayKey()): boolean {
  if (game.status === "final" || game.matchStatus === "final") return true;
  if (game.status === "live" || game.matchStatus === "live") return false;
  return venueDayKey(game) < today;
}

// The row's status tag (Figma "Game status tag"). Once scorekeeping starts a game it is live, then final:
// `matchStatus` says so, and `status` too since the backend's 12 Dec change. A cancelled or postponed game stays so.
export function gameStatusTag(game: ScheduleItem, today = todayKey()): { state: GameStatusTagState; label: string } {
  if (game.status === "cancelled") return { state: "postponed", label: "Cancelled" };
  if (game.status === "postponed") return { state: "postponed", label: "Postponed" };
  if (game.status === "live" || game.matchStatus === "live") return { state: "live", label: "Live" };
  if (game.status === "final" || game.matchStatus === "final") return { state: "final", label: "Final" };
  if (venueDayKey(game) < today) return { state: "final", label: "Completed" };
  if (game.status === "tentative") return { state: "upcoming", label: "Tentative" };
  return { state: "upcoming", label: "Scheduled" };
}

// What the coloured dot says: Home / Away / Neutral for a game, Event for a practice or other event.
export type GameKind = "home" | "away" | "neutral" | "event";

export function gameKind(game: ScheduleItem): GameKind {
  if (game.activityType === "PRACTICE") return "event";
  if (game.homeAway === "home" || game.homeAway === "away") return game.homeAway;
  return "neutral";
}

export const GAME_KIND_LABEL: Record<GameKind, string> = { home: "Home", away: "Away", neutral: "Neutral", event: "Event" };

// Figma dot colours (the table's location dot and the calendar legend).
export const GAME_KIND_COLOR: Record<GameKind | "completed", string> = {
  home: "bg-[#05df72]",
  away: "bg-[#8e51ff]",
  neutral: "bg-[#00d5be]",
  event: "bg-[#ff8904]",
  completed: "bg-[#898989]",
};

// "Girls Basketball" / "Middle School": the team that plays the game, from the game's own gender, sport and level.
export function gameTeam(game: ScheduleItem): { name: string; level: string | null } | null {
  const name = [game.gender, game.sports].filter(Boolean).join(" ");
  if (!name && !game.level) return null;
  return { name: name || "—", level: game.level };
}
