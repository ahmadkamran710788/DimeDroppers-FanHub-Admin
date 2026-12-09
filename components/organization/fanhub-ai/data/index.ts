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

// Over the message box once a chat has started, until the organiser types.
export const QUICK_PROMPTS = ["What’s on this weekend?", "Any requests waiting?", "How’s fundraising going?"];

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
};

// "periodDurationSeconds" → "Period duration seconds", "home_team" → "Home team".
export const fieldLabel = (key: string) => {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  const words = key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([a-z])(\d)/gi, "$1 $2")
    .trim()
    .toLowerCase();
  return words ? words[0].toUpperCase() + words.slice(1) : key;
};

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

// A date or date-time the API sent. `wall` when it has no Z or offset: the organization's own clock (a game's
// start), so its parts are read as written. With an offset it's a real instant, shown in the viewer's time.
export interface ParsedDate {
  at: Date;
  wall: boolean;
  // A plain date, with no time.
  dateOnly: boolean;
}

export function parseDateText(text: string): ParsedDate | null {
  const dateTime = ISO_DATE_TIME.exec(text);
  if (dateTime) {
    const [, y, mo, d, h, mi, offset] = dateTime;
    const at = offset ? new Date(text) : new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
    return Number.isNaN(at.getTime()) ? null : { at, wall: !offset, dateOnly: false };
  }
  const date = ISO_DATE.exec(text);
  if (!date) return null;
  const at = new Date(Number(date[1]), Number(date[2]) - 1, Number(date[3]));
  return Number.isNaN(at.getTime()) ? null : { at, wall: true, dateOnly: true };
}

// A date-time with Z or an offset (endsAt, createdAt…) is a real instant: shown in the viewer's time. One without
// (a game's start) is the organization's wall time: shown as written, with its timezone label ("ET") when known.
function formatDateText(text: string, zone: string | null): string | null {
  const parsed = parseDateText(text);
  if (!parsed) return null;
  if (parsed.dateOnly) return formatDay(parsed.at);
  const shown = `${formatDay(parsed.at)}, ${formatTime(parsed.at)}`;
  return parsed.wall && zone ? `${shown} ${zone}` : shown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// "America/New_York" → "ET" (US zones without the standard / daylight letter); other zones as the browser
// abbreviates them ("GMT+5"). A label the API already shortened ("ET") stays as it is.
function shortZone(zone: string): string {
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

// A record's timezone label ("ET"), sent beside a game's wall-time start; shown with the time, not on its own.
export const zoneOf = (record: Record<string, unknown>) =>
  typeof record.timezone === "string" && record.timezone ? shortZone(record.timezone) : null;

// One value of a card as text: dates readable, lists joined, a nested record by its name or its fields.
// `zone` is the record's timezone label, added to its wall-time dates.
export function formatValue(value: unknown, zone: string | null = null): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString("en-US");
  if (typeof value === "string") return formatDateText(value, zone) ?? value;
  if (Array.isArray(value)) return value.length ? value.map((v) => formatValue(v)).join(", ") : "—";
  if (isRecord(value)) {
    const name = value.name ?? value.title ?? value.label;
    if (typeof name === "string" && name) return name;
    const parts = Object.entries(value)
      .filter(([, v]) => v !== null && v !== undefined && v !== "" && !isRecord(v))
      .map(([k, v]) => `${fieldLabel(k)}: ${formatValue(v)}`);
    return parts.length ? parts.join(" · ") : "—";
  }
  return String(value);
}

// Whether a value fits a table cell (a nested record doesn't).
export const isFlat = (value: unknown) => !isRecord(value) && !(Array.isArray(value) && value.some(isRecord));

// "ORG_SOMETHING_NEW" → "Something new", for cards of a template this page doesn't know yet.
export const templateLabel = (template: string) => fieldLabel(template.replace(/^ORG_/, "").toLowerCase());
