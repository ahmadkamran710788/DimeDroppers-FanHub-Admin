import type { AgentArea, MessageState } from "@/utils/types/organiser-agent";

// The API sends only the area codes; labels and what each covers come from FANHUB_ORGANISER_AGENT_FRONTEND.md §8.
// CONTEXT is the organization profile (the overview tools sit under OPERATIONS).
export const AREAS: Record<AgentArea, { label: string; hint: string }> = {
  CONTEXT: { label: "Organization profile", hint: "Name, description, contact, address, colors and links" },
  SCHEDULE: { label: "Schedules & games", hint: "Games and fan-submitted schedules; add, move, cancel or delete games" },
  SCORE: { label: "Scores", hint: "Box scores, recaps, AI insights and game threads" },
  ROSTER: { label: "Teams, sports & players", hint: "Teams, players, parents, followers, coaches and role requests" },
  FUNDRAISING: { label: "Donation campaigns", hint: "Campaigns, donations and sponsor-funded needs" },
  TICKETS: { label: "Tickets", hint: "Ticket campaigns, orders, sales, games on sale and attendance" },
  ENGAGEMENT: {
    label: "Predictions, votes & challenges",
    hint: "Predictions, votes, challenges, fan wall, recognitions and photo booth",
  },
  MESSAGING: { label: "Messages", hint: "Direct and group messages to your teams’ people" },
  COMMERCIAL: { label: "Activations & sponsors", hint: "Activation inventory, sponsors, vendor booths and Sponsor AI" },
  TOURNAMENT: { label: "Events & divisions", hint: "Events, divisions, venues, standings, event games and documents" },
  OPERATIONS: {
    label: "Scorekeepers, videographers & command center",
    hint: "Officials, pools, requests, overview and live games",
  },
};

/// The stamp over every message, with its day even when it is today: "Dec 8, 5:08 PM".
export const formatStamp = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${day}, ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

// The new chat's suggestions (Figma 8.1): each sends its prompt as the first message.
export const STARTERS: { label: string; prompt: string }[] = [
  { label: "Upcoming games", prompt: "Show my upcoming games" },
  { label: "Add a team", prompt: "I want to add a team" },
  { label: "Move a game", prompt: "I want to move a game" },
  { label: "Invite a coach", prompt: "I want to invite a coach" },
  { label: "Donation campaigns", prompt: "Show my donation campaigns" },
];

// The API's limit on one message.
export const MESSAGE_MAX_CHARS = 1000;

// Without the socket, the open thread is checked this often while a reply is due (each check counts against
// the organization's 120 chat calls per 10 minutes)…
export const POLL_MS = 5_000;
// …and a reply that hasn't come by then is reported as late.
export const REPLY_WAIT_MS = 60_000;
// With the socket up every turn ends in a reply or an error; this only catches a backend whose worker isn't running.
export const REPLY_WAIT_CONNECTED_MS = 180_000;

// The backend's keyword stand-in answers anything it doesn't match with this: the API isn't running with Claude.
export const KEYWORD_FALLBACK_TEXT = "I can help with schedules, scores, Fan Hub, sponsor benefits and game-day tasks.";

// Each message carries a fresh id, so a resend is never run twice. crypto.randomUUID only exists in secure
// contexts (https or localhost).
export const newRequestId = () =>
  globalThis.crypto?.randomUUID?.() ??
  "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (Number(c) ^ ((Math.random() * 16) >> (Number(c) / 4))).toString(16)
  );

export const browserTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
};

// How a reply ended, for the thread list and under a reply that didn't go through.
export const STATE_STYLE: Record<MessageState, { label: string; color: string; text: string }> = {
  COMPLETED: { label: "Done", color: "bg-[#1d3a1e]", text: "text-[#a3e3a5]" },
  NEEDS_INPUT: { label: "Needs you", color: "bg-[#2a2148]", text: "text-[#d9ccff]" },
  PENDING: { label: "Working", color: "bg-white/10", text: "text-white/80" },
  BLOCKED: { label: "Not allowed", color: "bg-[#3d2a12]", text: "text-[#ffc999]" },
  FAILED: { label: "Failed", color: "bg-[#3d1717]", text: "text-[#ff9c9c]" },
  AWAITING_APPROVAL: { label: "Awaiting approval", color: "bg-white/10", text: "text-white/80" },
};

// Field names the plain split reads badly.
const FIELD_LABELS: Record<string, string> = {
  homeAway: "Home / away",
  startAt: "Start",
  endAt: "End",
  endsAt: "Ends",
  colors: "Colors",
  timezone: "Time zone",
};

// "periodDurationSeconds" → "Period duration seconds", "home_team" → "Home team". A money field's "Usd" and a
// percentage's "Percent" are left out ("grossSalesUsd" → "Gross sales"): the value shows them.
export const fieldLabel = (key: string) => {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  const words = key
    .replace(/(?<=.)(Usd|Percent)$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([a-z])(\d)/gi, "$1 $2")
    .trim()
    .toLowerCase();
  return words ? words[0].toUpperCase() + words.slice(1) : key;
};

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Something to show: not null, blank or an empty list.
export const present = (value: unknown) =>
  value !== null && value !== undefined && value !== "" && !(Array.isArray(value) && value.length === 0);

// ---- Time zones ----

// The short labels older replies sent, as the zones they stand for (to show a real instant in them).
const ZONE_OF_LABEL: Record<string, string> = {
  ET: "America/New_York",
  CT: "America/Chicago",
  MT: "America/Denver",
  PT: "America/Los_Angeles",
  AKT: "America/Anchorage",
  HT: "Pacific/Honolulu",
};

const ianaZone = (zone: string | null) =>
  zone ? (zone.includes("/") ? zone : (ZONE_OF_LABEL[zone.trim().toUpperCase()] ?? null)) : null;

// "America/New_York" → "ET" (US zones without the standard / daylight letter); other zones as the browser
// abbreviates them ("GMT+5"). A label the API already shortened ("ET") stays as it is.
export function zoneLabel(zone: string): string {
  if (!zone.includes("/")) return zone;
  try {
    const name = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "short" })
      .formatToParts(new Date())
      .find((part) => part.type === "timeZoneName")?.value;
    if (!name) return zone;
    return /^(E|C|M|P|AK|H)[SD]T$/.test(name) ? `${name.slice(0, -2)}T` : name;
  } catch {
    return zone;
  }
}

// The zone a record's times belong to: its own `timezone` (a game's venue), else the card's (the organisation's).
export const zoneOf = (record: Record<string, unknown>, fallback: string | null = null) =>
  typeof record.timezone === "string" && record.timezone ? record.timezone : fallback;

// ---- Dates ----

const ISO_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const formatDay = (at: Date) =>
  at.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(at.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
  });
export const formatTime = (at: Date) => at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// A date or date-time the API sent, as the clock time where it happens: `at`'s own parts (getDate, getHours…)
// are that time, so formatDay / formatTime show it as is.
export interface ParsedDate {
  at: Date;
  // The time is the place's (its zone's), not the viewer's: shown with the zone's label ("7:00 PM ET").
  zoned: boolean;
  // A plain date, with no time: a calendar day, never moved by a zone.
  dateOnly: boolean;
}

const valid = (at: Date) => !Number.isNaN(at.getTime());

// An instant's clock time in `zone`, as a Date whose own parts are that time.
function wallTimeIn(instant: Date, zone: string): Date | null {
  try {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        hourCycle: "h23",
      })
        .formatToParts(instant)
        .map((part) => [part.type, part.value])
    );
    const at = new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute));
    return valid(at) ? at : null;
  } catch {
    return null;
  }
}

// `zone` is where it happens (a game's venue, else the organisation). A time with an offset ("…T19:00:00-05:00")
// is shown in that zone, never the viewer's; one without (older replies) is that zone's clock time already.
// Only with no zone at all does an instant fall back to the viewer's time.
export function parseDateText(text: string, zone: string | null = null): ParsedDate | null {
  const dateTime = ISO_DATE_TIME.exec(text);
  if (dateTime) {
    const [, y, mo, d, h, mi, offset] = dateTime;
    if (!offset) {
      const at = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
      return valid(at) ? { at, zoned: !!zone, dateOnly: false } : null;
    }
    const instant = new Date(text);
    if (!valid(instant)) return null;
    const iana = ianaZone(zone);
    const local = iana ? wallTimeIn(instant, iana) : null;
    return local ? { at: local, zoned: true, dateOnly: false } : { at: instant, zoned: false, dateOnly: false };
  }
  const date = ISO_DATE.exec(text);
  if (!date) return null;
  const at = new Date(Number(date[1]), Number(date[2]) - 1, Number(date[3]));
  return valid(at) ? { at, zoned: false, dateOnly: true } : null;
}

// "7:00 PM ET": the time, with its zone's label when it's the place's time.
export const timeLabel = (parsed: ParsedDate, zone: string | null) =>
  `${formatTime(parsed.at)}${parsed.zoned && zone ? ` ${zoneLabel(zone)}` : ""}`;

function formatDateText(text: string, zone: string | null): string | null {
  const parsed = parseDateText(text, zone);
  if (!parsed) return null;
  if (parsed.dateOnly) return formatDay(parsed.at);
  return `${formatDay(parsed.at)}, ${timeLabel(parsed, zone)}`;
}

// ---- Values ----

export const formatMoney = (amount: number) => amount.toLocaleString("en-US", { style: "currency", currency: "USD" });

// Money comes in a field named "…Usd" as plain dollars, a percentage in "percent" / "…Percent".
const isMoneyKey = (key: string) => /Usd$/.test(key);
const isPercentKey = (key: string) => /^percent$|Percent$/.test(key);

// One field's value as text: money and percentages by the field's name ("grossUsd": 162 → "$162.00"), the rest
// by formatValue.
export function formatField(key: string, value: unknown, zone: string | null = null): string {
  if (typeof value === "number") {
    if (isMoneyKey(key)) return formatMoney(value);
    if (isPercentKey(key)) return `${value.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
  }
  return formatValue(value, zone);
}

const NAME_KEYS = ["name", "title", "label"];

// A nested record as one line. A named one (a game, a contact, a ticket type) leads with its name, then its other
// values: text as it is, money as money, counts with their label ("single ticket · $20.00 · 1 sold · 0 held").
// Any other is "Label: value" parts ("For upcoming games: 1 · For played games: 0"). Ids and the timezone are
// left out, and a ready-made "when" stands for the start it repeats.
export function recordText(record: Record<string, unknown>, zone: string | null = null): string {
  const own = zoneOf(record, zone);
  const nameKey = NAME_KEYS.find((key) => typeof record[key] === "string" && record[key]);
  const entries = Object.entries(record).filter(
    ([key, value]) =>
      present(value) &&
      !isRecord(value) &&
      key !== "id" &&
      key !== "timezone" &&
      key !== nameKey &&
      !(typeof value === "string" && UUID.test(value)) &&
      !(key === "start" && typeof record.when === "string" && record.when)
  );
  if (!nameKey) {
    const parts = entries.map(([key, value]) => `${fieldLabel(key)}: ${formatField(key, value, own)}`);
    return parts.length ? parts.join(" · ") : "—";
  }
  const parts = entries.map(([key, value]) => {
    if (typeof value === "number" && !isMoneyKey(key) && !isPercentKey(key)) {
      return `${value.toLocaleString("en-US")} ${fieldLabel(key).toLowerCase()}`;
    }
    if (typeof value === "boolean") return `${fieldLabel(key)}: ${value ? "Yes" : "No"}`;
    return formatField(key, value, own);
  });
  return [String(record[nameKey]), ...parts].join(" · ");
}

// One value of a card as text: dates readable in their zone, lists joined, a nested record as one line.
export function formatValue(value: unknown, zone: string | null = null): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString("en-US");
  if (typeof value === "string") return formatDateText(value, zone) ?? value;
  if (Array.isArray(value)) {
    if (!value.length) return "—";
    return value.map((v) => formatValue(v, zone)).join(value.some(isRecord) ? "; " : ", ");
  }
  if (isRecord(value)) return recordText(value, zone);
  return String(value);
}

// Whether a value fits a table cell (a nested record doesn't).
export const isFlat = (value: unknown) => !isRecord(value) && !(Array.isArray(value) && value.some(isRecord));

// "ORG_SOMETHING_NEW" → "Something new", for cards of a template this page doesn't know yet.
export const templateLabel = (template: string) => fieldLabel(template.replace(/^ORG_/, "").toLowerCase());
