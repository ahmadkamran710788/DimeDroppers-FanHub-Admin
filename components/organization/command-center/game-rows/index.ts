import type { GameStatusTagState } from "@/components/common/game-status-tag";
import { venueDateParts, venueTime } from "@/components/organization/schedule/game-date";
import { gameKind, gameStatusTag, gameTeam, isGameCompleted, type GameKind } from "@/components/organization/schedule/game-status";
import { schoolSideOf } from "@/components/organization/command-center/school-side";
import type { LiveGame } from "@/utils/types/command-center";
import type { ScheduleItem } from "@/utils/types/schedule";
import type { SavedSchool } from "@/utils/types/school";

// One row of the dashboard's games table (Figma "Live games table"), for a live game or an upcoming one.
export interface GameRowData {
  id: string;
  date: { day: string; month: string; weekday: string };
  // "vs Sparks" at home, "at Sparks" away.
  opponent: string;
  // For the crest's initials when there's no logo.
  opponentName: string;
  opponentLogo: string | null;
  team: { name: string; level: string | null } | null;
  kind: GameKind;
  venue: string | null;
  // The score ("52 – 48", the school's first) or the start time ("1:00 PM").
  middle: string;
  isScore: boolean;
  status: { state: GameStatusTagState; label: string };
  // Recap and Highlights open in the row's details once the game is played.
  completed: boolean;
}

const ORDINAL_PREFIX: [RegExp, string][] = [
  [/QUARTER/i, "Q"],
  [/HALF/i, "H"],
  [/PERIOD/i, "P"],
  [/INNING/i, "Inn "],
];

const clock = (seconds: number) =>
  `${Math.floor(Math.max(0, seconds) / 60)}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`;

// Figma's tag: "Live · Q4 3:12", "Live · Set 2", or "Live" when the scorekeeper hasn't started the clock;
// "Final" once the game has ended.
function liveLabel(live: LiveGame["live"], ended: boolean): string {
  if (ended) return "Final";
  const { currentPeriod: period, periodFormat: format, gameClockSeconds: seconds } = live;
  if (format?.toUpperCase().includes("SET")) return period != null ? `Live · Set ${period}` : "Live";
  const prefix = ORDINAL_PREFIX.find(([re]) => re.test(format ?? ""))?.[1] ?? "Q";
  const parts = [period != null ? `${prefix}${period}` : null, seconds != null ? clock(seconds) : null].filter(Boolean);
  return parts.length ? `Live · ${parts.join(" ")}` : "Live";
}

// A live game from GET /command-center/live-games. The API has no venue or team level yet, so those stay empty;
// a tournament game (the school on neither side) is home vs away.
// `school` finds the organisation's side.
export function liveGameRow(game: LiveGame, school: SavedSchool | null): GameRowData {
  const side = schoolSideOf(game, school);
  const opponent = side === "away" ? game.home : game.away;
  const ended = game.matchStatus === "final" || !!game.live.endedAt;
  const { homePoints: home, awayPoints: away } = game.live;
  return {
    id: game.id,
    date: venueDateParts(game),
    opponent: side ? `${side === "away" ? "at" : "vs"} ${opponent?.name ?? "TBD"}` : `${game.home?.name ?? "TBD"} vs ${game.away?.name ?? "TBD"}`,
    // A team without its own logo shows its initials, never the organisation's crest.
    opponentName: (side ? opponent?.name : game.home?.name) ?? "TBD",
    opponentLogo: (side ? opponent?.logoUrl : game.home?.logoUrl) || null,
    team: null,
    kind: side ?? "neutral",
    venue: null,
    middle: side === "away" ? `${away} – ${home}` : `${home} – ${away}`,
    isScore: true,
    status: { state: ended ? "final" : "live", label: liveLabel(game.live, ended) },
    completed: ended,
  };
}

// An upcoming game from GET /schedules; an opponent without its own logo shows its initials.
export function scheduleGameRow(game: ScheduleItem): GameRowData {
  const status = gameStatusTag(game);
  return {
    id: game.id,
    date: venueDateParts(game),
    opponent: game.opponent ? `${game.homeAway === "away" ? "at" : "vs"} ${game.opponent}` : game.title,
    opponentName: game.opponent || game.title || "TBD",
    opponentLogo: game.opponentLogoUrl || null,
    team: gameTeam(game),
    kind: gameKind(game),
    venue: game.location,
    middle: venueTime(game),
    isScore: false,
    status,
    completed: isGameCompleted(game),
  };
}
