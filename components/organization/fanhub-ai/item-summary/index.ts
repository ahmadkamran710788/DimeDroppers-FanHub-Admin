import {
  fieldLabel,
  formatDay,
  formatField,
  formatMoney,
  formatValue,
  isFlat,
  isRecord,
  parseDateText,
  present,
  zoneOf,
} from "@/components/organization/fanhub-ai/data";

type Item = Record<string, unknown>;

// The API sends each list row as plain fields; these keys say which field plays which part in the row.
const TITLE_KEYS = ["title", "name", "game", "matchup", "label", "holder", "campaign", "team", "opponent", "event", "change"];
const IMAGE_KEYS = ["logoUrl", "logo", "imageUrl", "image", "avatarUrl", "photoUrl", "crestUrl"];
const STATUS_KEYS = ["status", "ticketStatus", "displayStatus", "matchStatus", "state"];
const WHEN_KEYS = ["gameAt", "startsAt", "startAt", "start", "date", "when", "paidAt", "endsAt", "requestedAt", "createdAt"];
const TAG_KEYS = ["kind", "role", "type"];
// The row's headline number, the first one it has.
const METRIC_KEYS = [
  "score",
  "totalUsd",
  "amountUsd",
  "raisedUsd",
  "grossSalesUsd",
  "grossUsd",
  "paidTotalUsd",
  "priceUsd",
  "total",
  "gross",
  "raised",
  "amount",
  "price",
];
// Older replies: metrics that are dollars when they come as a bare number (a ticket campaign's "gross": 280).
const MONEY_KEYS = new Set(["gross", "raised", "amount", "price", "revenue"]);
// Never shown as a detail: ids, the timezone (it goes with the times) and flags read for something else.
const HIDDEN_KEYS = new Set(["id", "timezone", "fanId", "canAnswer", "endDatePassed"]);

export const STATUS_FIELD_KEYS = new Set(STATUS_KEYS);

export interface ItemSummary {
  title: string;
  // For the avatar's initials, and its logo when the row has one.
  avatarName: string;
  imageUrl: string | null;
  status: string | null;
  when: string | null;
  tag: string | null;
  metric: { label: string; value: string } | null;
  // A goal it's working towards, drawn as a bar.
  progress: (Progress & { label: string }) | null;
  // The other short fields, as "Label: value".
  details: { label: string; value: string }[];
  // Fields left out of the row (nested records, long lists): the row opens to show everything.
  hasHidden: boolean;
}

export interface Progress {
  // 0–100.
  percent: number;
  current: string;
  goal: string;
}

const clampPercent = (percent: number) => Math.max(0, Math.min(100, percent));

// A goal sent as numbers: { raisedUsd, goalUsd, percent } on a campaign, { currentUsd, goalUsd, percent } as a
// stats record's active goal. `keys` are the fields it was made from.
export function goalOf(record: Item): (Progress & { keys: string[] }) | null {
  const goal = record.goalUsd;
  const currentKey = ["raisedUsd", "currentUsd"].find((key) => typeof record[key] === "number");
  if (typeof goal !== "number" || !(goal > 0) || !currentKey) return null;
  const current = record[currentKey] as number;
  const percent = typeof record.percent === "number" ? record.percent : (current / goal) * 100;
  return {
    percent: clampPercent(percent),
    current: formatMoney(current),
    goal: formatMoney(goal),
    keys: [currentKey, "goalUsd", "percent"],
  };
}

const AMOUNT = String.raw`\$?\d[\d,]*(?:\.\d+)?`;
const OF_GOAL = new RegExp(`(${AMOUNT})\\s+of\\s+(${AMOUNT})(?:\\s*\\((\\d+(?:\\.\\d+)?)%\\))?`, "i");
const toNumber = (amount: string) => Number(amount.replace(/[$,]/g, ""));

// Older replies: "$778.00 of $1,000.00" or "$778.00 of $1,000.00 (78%)" → how far along a goal is.
export function progressOf(value: unknown): Progress | null {
  if (typeof value !== "string") return null;
  const match = OF_GOAL.exec(value);
  if (!match) return null;
  const [, current, goal, stated] = match;
  const goalNumber = toNumber(goal);
  if (!(goalNumber > 0)) return null;
  const percent = stated ? Number(stated) : (toNumber(current) / goalNumber) * 100;
  return { percent: clampPercent(percent), current, goal };
}

const firstKey = (item: Item, keys: string[], test: (value: unknown) => boolean = present) =>
  keys.find((key) => key in item && test(item[key])) ?? null;

const isText = (value: unknown) => typeof value === "string" && value.trim() !== "";
const isUrl = (value: unknown) => typeof value === "string" && /^https?:\/\//i.test(value);

// A row's status as the organiser reads it: an active campaign past its end date is flagged (amber), and a game
// whose tickets "ENDED" has been played (it isn't the campaign that ended).
function statusOf(item: Item, key: string | null): string | null {
  if (!key) return null;
  const status = String(item[key]);
  if (item.endDatePassed === true && /active/i.test(status)) return "Active · end date passed";
  if (key === "ticketStatus" && /^ended$/i.test(status)) return "Played";
  return status;
}

// One list row in parts: a title, an avatar, the status chip, when it happens, a tag ("Videographer"), a headline
// number (score, total) and the remaining short fields. `zone` is the card's (the organisation's).
export function summarizeItem(item: Item, cardZone: string | null = null, maxDetails = 4): ItemSummary {
  const zone = zoneOf(item, cardZone);
  const used = new Set<string>();
  const take = (key: string | null) => {
    if (key) used.add(key);
    return key;
  };

  const titleKey = take(firstKey(item, TITLE_KEYS, isText));
  const imageKey = take(firstKey(item, IMAGE_KEYS, isUrl));
  const statusKey = take(firstKey(item, STATUS_KEYS, isText));
  const whenKey = take(firstKey(item, WHEN_KEYS, isText));
  const tagKey = take(firstKey(item, TAG_KEYS, isText));

  const goal = goalOf(item);
  goal?.keys.forEach((key) => used.add(key));
  const progressKey = goal ? null : take(Object.keys(item).find((key) => progressOf(item[key])) ?? null);
  const progress = goal
    ? { percent: goal.percent, current: goal.current, goal: goal.goal, label: "Raised" }
    : progressKey
      ? { ...progressOf(item[progressKey])!, label: fieldLabel(progressKey) }
      : null;

  // Not one the goal's bar already shows ("$60.00 of $200.00").
  const metricKey = take(
    firstKey(
      item,
      METRIC_KEYS.filter((key) => !used.has(key)),
      (v) => present(v) && isFlat(v) && !progressOf(v) && typeof v !== "object"
    )
  );
  const metricValue = (key: string) =>
    MONEY_KEYS.has(key) && typeof item[key] === "number" ? formatMoney(item[key] as number) : formatField(key, item[key], zone);

  const title = titleKey ? String(item[titleKey]) : "Item";
  const nameKey = typeof item.name === "string" && item.name ? "name" : titleKey;

  const rest = Object.keys(item).filter((key) => !used.has(key) && !HIDDEN_KEYS.has(key) && !IMAGE_KEYS.includes(key));
  const short = rest.filter(
    (key) => present(item[key]) && isFlat(item[key]) && formatField(key, item[key], zone).length <= 48
  );
  const shown = short.slice(0, maxDetails);

  return {
    title,
    avatarName: nameKey ? String(item[nameKey]) : title,
    imageUrl: imageKey ? String(item[imageKey]) : null,
    status: statusOf(item, statusKey),
    when: whenKey ? formatValue(item[whenKey], zone) : null,
    tag: tagKey ? fieldLabel(String(item[tagKey]).toLowerCase()) : null,
    metric: metricKey ? { label: fieldLabel(metricKey), value: metricValue(metricKey) } : null,
    progress,
    details: shown.map((key) => ({ label: fieldLabel(key), value: formatField(key, item[key], zone) })),
    hasHidden: rest.some((key) => present(item[key]) && !shown.includes(key)),
  };
}

// ---- Requests ----

// The request types (FANHUB_AI_RESPONSES_PANEL_UPDATE.md §4), when there's no role to name it by.
const REQUEST_TYPE: Record<string, string> = {
  FAN_WALL: "Fan wall photo",
  TEAM_ROLE: "Team role",
  OFFICIAL_POOL: "Official pool",
  GAME_OFFICIAL: "Game official",
};

export interface RequestSummary {
  id: string | null;
  name: string;
  avatarUrl: string | null;
  // "Videographer", "Fan wall photo".
  tag: string | null;
  // What it's for ("Photo for the fan wall", "Game already played").
  note: string | null;
  // The game it's for: "Twin Lakes vs Landmark · Mon, Jan 11, 6:00 PM ET".
  game: string | null;
  // "Requested Thu, Dec 3".
  requested: string | null;
  // Side and team, when they apply.
  extra: string[];
  status: string | null;
  // The backend's say on whether Accept / Reject apply; null on older replies (then the status decides).
  canAnswer: boolean | null;
  // What it can still be turned into: both while waiting; an answered request (FANHUB_AI_PANEL_FIXES_12_DEC.md §1)
  // only the other one, as accepting an accepted request is refused.
  decisions: RequestDecision[];
}

export type RequestDecision = "accept" | "reject";

function decisionsOf(status: string): RequestDecision[] {
  if (/accept|approv/i.test(status)) return ["reject"];
  if (/reject|declin/i.test(status)) return ["accept"];
  return ["accept", "reject"];
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// One request of any requests list (waiting, official, team role): one shape, one design.
export function summarizeRequest(item: Item, cardZone: string | null = null): RequestSummary {
  const zone = zoneOf(item, cardZone);
  const role = text(item.role);
  const type = text(item.requestType);

  let game: string | null = null;
  if (isRecord(item.game)) {
    const gameZone = zoneOf(item.game, zone);
    const title = text(item.game.title);
    const when = text(item.game.when) || (text(item.game.start) ? formatValue(item.game.start, gameZone) : "");
    game = [title, when].filter(Boolean).join(" · ") || null;
  } else if (text(item.game)) {
    // Older replies: the game's name, its time apart.
    game = [text(item.game), text(item.gameAt)].filter(Boolean).join(" · ");
  }

  const requestedAt = text(item.requestedAt) ? parseDateText(text(item.requestedAt), zone) : null;
  const side = text(item.side);

  return {
    id: text(item.id) || null,
    name: text(item.name) || text(item.email) || "A fan",
    avatarUrl: isUrl(item.avatarUrl) ? String(item.avatarUrl) : null,
    tag: role ? fieldLabel(role.toLowerCase()) : (REQUEST_TYPE[type] ?? (type ? fieldLabel(type.toLowerCase()) : null)),
    note: text(item.note) || null,
    game,
    requested: requestedAt ? `Requested ${formatDay(requestedAt.at)}` : null,
    extra: [side ? `${fieldLabel(side.toLowerCase())} side` : "", text(item.team)].filter(Boolean),
    status: text(item.status) || null,
    canAnswer: typeof item.canAnswer === "boolean" ? item.canAnswer : null,
    decisions: decisionsOf(text(item.status)),
  };
}

// An option label the agent writes as "Title · Day, time ET" → its title and the rest.
export function splitLabel(label: string): { title: string; meta: string | null } {
  const [title, ...meta] = label.split(" · ");
  return { title: title.trim(), meta: meta.length ? meta.join(" · ").trim() : null };
}
