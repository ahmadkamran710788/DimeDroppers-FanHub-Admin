import { formatDay, formatValue, parseDateText, timeLabel, zoneOf } from "@/components/organization/fanhub-ai/data";

type Item = Record<string, unknown>;

// A game row of an ORG_LIST: when it starts, and a matchup title ("A vs B", "vs Opponent") or the fields only a
// game has (opponent, home / away, its officials). Events, teams and campaigns have none of these.
const WHEN_KEYS = ["gameAt", "start", "startAt", "startsAt", "date"];
const TITLE_KEYS = ["title", "game", "matchup", "name"];
const MATCHUP = /^(.*?)\s+(vs\.?|v\.?|at|@)\s+(.+)$/i;
const LEADING = /^(vs\.?|at|@)\s+(.+)$/i;
const GAME_KEYS = ["opponent", "homeAway", "scorekeeper", "awayScorekeeper", "homeScorekeeper", "videographer"];

// The officials a game can have, in the order shown. A key the row doesn't carry isn't shown.
const STAFF = [
  { key: "scorekeeper", label: "Scorekeeper", role: "scorekeeper" },
  { key: "homeScorekeeper", label: "Home scorekeeper", role: "home scorekeeper" },
  { key: "awayScorekeeper", label: "Away scorekeeper", role: "away scorekeeper" },
  { key: "videographer", label: "Videographer", role: "videographer" },
];

// Short facts shown as chips under the matchup.
const DETAIL_KEYS = ["division", "sport", "sports", "level", "gender"];
const PLACE_KEYS = ["location", "venue", "place"];
const STATUS_KEYS = ["status", "matchStatus", "displayStatus"];
// A game that is over (or off): no officials to assign. Tournament games say so in "status", school games in
// "played" (their status stays "confirmed").
const OVER = /final|complete|ended|played|cancel/i;

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const url = (value: unknown) => (typeof value === "string" && /^https?:\/\//i.test(value) ? value : null);
const firstText = (item: Item, keys: string[]) => keys.map((k) => text(item[k])).find(Boolean) ?? "";

export interface GameSide {
  name: string;
  logo: string | null;
}

export interface GameSummary {
  title: string;
  left: GameSide;
  right: GameSide;
  // "vs" for a home or neutral game, "at" for an away one.
  joiner: "vs" | "at";
  // For the date badge: "WED", "9", "DEC".
  badge: { weekday: string; day: string; month: string } | null;
  // "Wed, Dec 9" and "6:00 PM ET", also used in what the action buttons ask.
  dayLabel: string | null;
  time: string | null;
  status: string | null;
  score: string | null;
  staff: { label: string; role: string; name: string | null }[];
  // Division, sport, level: chips over the matchup.
  details: string[];
  place: string | null;
  // Played or cancelled: nothing to assign.
  over: boolean;
}

export function isGameItem(item: Item): boolean {
  const when = WHEN_KEYS.some((key) => text(item[key]) && parseDateText(text(item[key])));
  if (!when) return false;
  const title = firstText(item, TITLE_KEYS);
  return MATCHUP.test(title) || LEADING.test(title) || GAME_KEYS.some((key) => key in item);
}

// One game in parts, for its card. `org` is the signed-in organization, the side a "vs Opponent" title leaves out;
// `cardZone` the organisation's zone, for a game without its own. Its date and time are the venue's.
export function summarizeGame(item: Item, org: GameSide, cardZone: string | null = null): GameSummary {
  const title = firstText(item, TITLE_KEYS) || "Game";
  const zone = zoneOf(item, cardZone);
  const away = text(item.homeAway).toLowerCase() === "away";

  // "Austin Lions vs Houston Titans" names both sides; "vs Amador Valley" (a school's own game) only the opponent.
  const matchup = MATCHUP.exec(title);
  const leading = LEADING.exec(title);
  const opponent = text(item.opponent) || (leading ? leading[2] : "") || (!matchup ? title : "");
  const opponentLogo = url(item.opponentLogoUrl) ?? url(item.awayLogoUrl);
  const left: GameSide =
    matchup && matchup[1].trim() ? { name: matchup[1].trim(), logo: url(item.homeLogoUrl) } : org;
  const right: GameSide =
    matchup && matchup[1].trim() ? { name: matchup[3].trim(), logo: opponentLogo } : { name: opponent || "TBD", logo: opponentLogo };
  const joiner = (matchup && /^(at|@)$/i.test(matchup[2])) || (leading && /^(at|@)/i.test(leading[1])) || away ? "at" : "vs";

  const whenText = WHEN_KEYS.map((key) => text(item[key])).find((v) => v && parseDateText(v)) ?? "";
  const parsed = whenText ? parseDateText(whenText, zone) : null;
  const badge = parsed
    ? {
        weekday: parsed.at.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(),
        day: String(parsed.at.getDate()),
        month: parsed.at.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
      }
    : null;
  const time = parsed && !parsed.dateOnly ? timeLabel(parsed, zone) : null;

  const score = item.score !== null && item.score !== undefined && item.score !== "" ? formatValue(item.score) : null;
  const staff = STAFF.filter(({ key }) => key in item).map(({ key, label, role }) => ({
    label,
    role,
    name: item[key] === null || item[key] === undefined || item[key] === "" ? null : formatValue(item[key]),
  }));
  const details = DETAIL_KEYS.map((key) => text(item[key])).filter(Boolean);
  const status = firstText(item, STATUS_KEYS);
  const played = text(item.played);

  return {
    title,
    left,
    right,
    joiner,
    badge,
    dayLabel: parsed ? formatDay(parsed.at) : null,
    time,
    // A school game that was played still says "confirmed": it shows "Final" then.
    status: OVER.test(played) && !OVER.test(status) ? played : status || null,
    score: score === "—" ? null : score,
    staff,
    details,
    place: firstText(item, PLACE_KEYS) || null,
    over: OVER.test(status) || OVER.test(played),
  };
}
