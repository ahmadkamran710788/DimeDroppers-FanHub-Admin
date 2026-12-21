import { TEAM_LEVEL_OPTIONS, withCurrent } from "@/components/organization/teams/team-options";
import { GENDER_OPTIONS, SEASON_OPTIONS, SPORTS_OPTIONS } from "@/utils/constants/schedule";
import type { ScheduleItem } from "@/utils/types/schedule";

// Add a game, edit one, or duplicate one into a new game (the original stays as it is).
export type GameFormMode = "add" | "edit" | "duplicate";

export interface GameForm {
  title: string;
  opponent: string;
  homeAway: string;
  status: string;
  gender: string;
  sports: string;
  season: string;
  level: string;
  isAllDay: boolean;
  // "2027-01-11"
  date: string;
  // "20:00"; empty on an all-day game.
  startTime: string;
  endTime: string;
  // Venue.
  location: string;
  // Court / Field: in the design, but the schedule API has no field for it yet, so it only feeds the preview.
  court: string;
}

export const EMPTY_FORM: GameForm = {
  title: "",
  opponent: "",
  homeAway: "",
  status: "confirmed",
  gender: "",
  sports: "",
  season: "",
  level: "",
  isAllDay: false,
  date: "",
  startTime: "",
  endTime: "",
  location: "",
  court: "",
};

type Option = { label: string; value: string };

export const HOME_AWAY_OPTIONS: Option[] = [
  { label: "Home", value: "home" },
  { label: "Away", value: "away" },
  { label: "Neutral", value: "neutral" },
];

const STATUS_OPTIONS: Option[] = [
  { label: "Confirmed", value: "confirmed" },
  { label: "Tentative", value: "tentative" },
  { label: "Cancelled", value: "cancelled" },
];

// Set by scorekeeping or the calendar, not picked here; shown when a game already has one.
const OTHER_STATUS_LABELS: Record<string, string> = { postponed: "Postponed", live: "Live", final: "Final" };

// The dropdowns, each with the game's saved value even when it isn't in the list (e.g. Season "2026–27"),
// so the field shows it instead of "Select…". Level uses the Teams list, which has the middle-school levels.
export function gameOptions(form: GameForm) {
  const status =
    form.status && !STATUS_OPTIONS.some((o) => o.value === form.status)
      ? [...STATUS_OPTIONS, { label: OTHER_STATUS_LABELS[form.status] ?? form.status, value: form.status }]
      : STATUS_OPTIONS;
  return {
    homeAway: withCurrent(HOME_AWAY_OPTIONS, form.homeAway),
    status,
    gender: withCurrent(GENDER_OPTIONS, form.gender),
    sports: withCurrent(SPORTS_OPTIONS, form.sports),
    season: withCurrent(SEASON_OPTIONS, form.season),
    level: withCurrent(TEAM_LEVEL_OPTIONS, form.level),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

// `start` / `end` hold the game's wall-clock time at the venue with a "Z" that isn't a real offset (the backend
// turns it into utcTime with the organisation's zone, and the Schedule reads it as venue time). The form reads
// and writes those digits as they are, so saving a game without touching its time never moves it. An all-day
// game is its date at 00:00.
const wallDate = (value: string) => (/^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : "");
const wallTime = (value: string | null) => (value && /T\d{2}:\d{2}/.test(value) ? value.slice(11, 16) : "");

const KNOWN_STATUSES = STATUS_OPTIONS.map((o) => o.value);

// A saved game as form values. A duplicate starts with no date (the organiser picks the new one) and the
// normal "confirmed" status unless the original was tentative or cancelled.
export function formFromGame(game: ScheduleItem, mode: GameFormMode): GameForm {
  const duplicate = mode === "duplicate";
  const status = game.status ?? "confirmed";
  return {
    title: game.title ?? "",
    opponent: game.opponent ?? "",
    homeAway: game.homeAway ?? "",
    status: duplicate && !KNOWN_STATUSES.includes(status) ? "confirmed" : status,
    gender: game.gender ?? "",
    sports: game.sports ?? "",
    season: game.season ?? "",
    level: game.level ?? "",
    isAllDay: game.isAllDay,
    date: duplicate ? "" : wallDate(game.start),
    startTime: game.isAllDay ? "" : wallTime(game.start),
    endTime: game.isAllDay ? "" : wallTime(game.end),
    location: game.location ?? "",
    court: "",
  };
}

const startValue = (form: GameForm) => `${form.date}T${form.isAllDay ? "00:00" : form.startTime}:00.000Z`;

const endValue = (form: GameForm) => (!form.isAllDay && form.endTime ? `${form.date}T${form.endTime}:00.000Z` : null);

// PATCH body: every field the form shows; an emptied one is sent as null, which clears it. The opponent logo
// goes separately (see the page). Description isn't on the form, so it's left as it is.
export function updateBody(form: GameForm): Record<string, unknown> {
  const orNull = (v: string) => v.trim() || null;
  return {
    title: form.title.trim(),
    opponent: orNull(form.opponent),
    location: orNull(form.location),
    start: startValue(form),
    end: endValue(form),
    isAllDay: form.isAllDay,
    homeAway: orNull(form.homeAway),
    status: form.status || "confirmed",
    gender: orNull(form.gender),
    season: orNull(form.season),
    sports: orNull(form.sports),
    level: orNull(form.level),
  };
}

// POST body (add / duplicate): only the filled fields. A duplicate also keeps the original's team, the
// opponent's Fan Hub team (two-team live scoring) and its description.
export function createBody(form: GameForm, original?: ScheduleItem | null): Record<string, string | boolean> {
  const body: Record<string, string | boolean> = {
    title: form.title.trim(),
    start: startValue(form),
    isAllDay: form.isAllDay,
    status: form.status || "confirmed",
  };
  const optional: Record<string, string | null | undefined> = {
    opponent: form.opponent.trim(),
    location: form.location.trim(),
    end: endValue(form),
    homeAway: form.homeAway,
    gender: form.gender,
    season: form.season,
    sports: form.sports,
    level: form.level,
    description: original?.description,
    teamId: original?.teamId,
    opponentSchoolTeamId: original?.opponentSchoolTeamId,
  };
  Object.entries(optional).forEach(([key, value]) => {
    if (value) body[key] = value;
  });
  return body;
}

// Preview card labels: "JAN 11" and "8:00 PM" ("All Day" for an all-day game, "TBD" until picked).
export function previewDate(date: string): string {
  if (!date) return "TBD";
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "TBD";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
}

export function previewTime(form: GameForm): string {
  if (form.isAllDay) return "All Day";
  if (!form.startTime) return "TBD";
  const [h, m] = form.startTime.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}

// Per mode: the page title and line under it, the primary button, and the "What happens next" note.
export function modeCopy(mode: GameFormMode, original?: ScheduleItem | null) {
  if (mode === "edit") {
    return {
      title: "Edit game",
      description: "Update the game details, date, location and opponent logo.",
      primary: "Save changes",
      next: "Your changes update the Schedule, the Next Game card and the Fan Hub app as soon as you save.",
      saved: "Game updated",
    };
  }
  if (mode === "duplicate") {
    return {
      title: "Duplicate game",
      description: `A copy of ${original?.title ?? "the game"}. Change the date, time and home / away, then create the game.`,
      primary: "Create game",
      next: "The new game shows up on the Schedule, the Next Game card and in the Fan Hub app as soon as you create it.",
      saved: "Game created",
    };
  }
  return {
    title: "Add game",
    description: "Add the game details, date, location and opponent logo.",
    primary: "Add game",
    next: "The new game shows up on the Schedule, the Next Game card and in the Fan Hub app as soon as you add it.",
    saved: "Game added",
  };
}
