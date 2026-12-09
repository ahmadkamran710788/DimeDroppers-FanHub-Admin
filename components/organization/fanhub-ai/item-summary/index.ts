import { fieldLabel, formatValue, isFlat, zoneOf } from "@/components/organization/fanhub-ai/data";

type Item = Record<string, unknown>;

// The API sends each list row as plain fields; these keys say which field plays which part in the row.
const TITLE_KEYS = ["title", "name", "game", "label", "holder", "campaign", "team", "opponent", "event"];
const IMAGE_KEYS = ["logoUrl", "logo", "imageUrl", "image", "avatarUrl", "photoUrl", "crestUrl"];
const STATUS_KEYS = ["status", "displayStatus", "matchStatus", "state"];
const WHEN_KEYS = ["gameAt", "startsAt", "startAt", "start", "date", "when", "paidAt", "endsAt", "createdAt"];
const TAG_KEYS = ["kind", "role", "type"];
const METRIC_KEYS = ["score", "total", "gross", "raised", "amount", "price"];
// Metrics that are dollars when they come as a bare number (a ticket campaign's "gross": 280).
const MONEY_KEYS = new Set(["gross", "raised", "amount", "price", "revenue"]);
// Never shown as a detail: ids, and the timezone label (it goes with the times).
const HIDDEN_KEYS = new Set(["id", "timezone"]);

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
  // A goal it's working towards ("raised": "$778.00 of $1,000.00"), drawn as a bar.
  progress: (Progress & { label: string }) | null;
  // The other short fields, as "Label: value".
  details: { label: string; value: string }[];
  // Fields left out of the row (nested records, long lists): the row opens to show everything.
  hasHidden: boolean;
}

const present = (value: unknown) => value !== null && value !== undefined && value !== "";

export interface Progress {
  // 0–100.
  percent: number;
  current: string;
  goal: string;
}

const AMOUNT = String.raw`\$?\d[\d,]*(?:\.\d+)?`;
const OF_GOAL = new RegExp(`(${AMOUNT})\\s+of\\s+(${AMOUNT})(?:\\s*\\((\\d+(?:\\.\\d+)?)%\\))?`, "i");
const toNumber = (amount: string) => Number(amount.replace(/[$,]/g, ""));

// "$778.00 of $1,000.00" or "$778.00 of $1,000.00 (78%)" → how far along a goal is.
export function progressOf(value: unknown): Progress | null {
  if (typeof value !== "string") return null;
  const match = OF_GOAL.exec(value);
  if (!match) return null;
  const [, current, goal, stated] = match;
  const goalNumber = toNumber(goal);
  if (!(goalNumber > 0)) return null;
  const percent = stated ? Number(stated) : (toNumber(current) / goalNumber) * 100;
  return { percent: Math.max(0, Math.min(100, percent)), current, goal };
}

const firstKey = (item: Item, keys: string[], test: (value: unknown) => boolean = present) =>
  keys.find((key) => key in item && test(item[key])) ?? null;

const isText = (value: unknown) => typeof value === "string" && value.trim() !== "";
const isUrl = (value: unknown) => typeof value === "string" && /^https?:\/\//i.test(value);

// One list row in parts: a title, an avatar, the status chip, when it happens, a tag ("Videographer"), a headline
// number (score, total) and the remaining short fields.
export function summarizeItem(item: Item, maxDetails = 3): ItemSummary {
  const zone = zoneOf(item);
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
  const progressKey = take(Object.keys(item).find((key) => progressOf(item[key])) ?? null);
  const progress = progressKey ? progressOf(item[progressKey]) : null;
  const metricKey = take(firstKey(item, METRIC_KEYS, (v) => present(v) && isFlat(v) && !progressOf(v)));

  const title = titleKey ? String(item[titleKey]) : "Item";
  const nameKey = typeof item.name === "string" && item.name ? "name" : titleKey;

  const rest = Object.keys(item).filter((key) => !used.has(key) && !HIDDEN_KEYS.has(key) && !IMAGE_KEYS.includes(key));
  const short = rest.filter((key) => present(item[key]) && isFlat(item[key]) && formatValue(item[key], zone).length <= 48);

  return {
    title,
    avatarName: nameKey ? String(item[nameKey]) : title,
    imageUrl: imageKey ? String(item[imageKey]) : null,
    status: statusKey ? String(item[statusKey]) : null,
    when: whenKey ? formatValue(item[whenKey], zone) : null,
    tag: tagKey ? fieldLabel(String(item[tagKey]).toLowerCase()) : null,
    metric: metricKey
      ? {
          label: fieldLabel(metricKey),
          value:
            MONEY_KEYS.has(metricKey) && typeof item[metricKey] === "number"
              ? (item[metricKey] as number).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 })
              : formatValue(item[metricKey], zone),
        }
      : null,
    progress: progress && progressKey ? { ...progress, label: fieldLabel(progressKey) } : null,
    details: short.slice(0, maxDetails).map((key) => ({ label: fieldLabel(key), value: formatValue(item[key], zone) })),
    hasHidden: rest.some((key) => present(item[key]) && !short.slice(0, maxDetails).includes(key)),
  };
}

// An option label the agent writes as "Title · Day, time ET" → its title and the rest.
export function splitLabel(label: string): { title: string; meta: string | null } {
  const [title, ...meta] = label.split(" · ");
  return { title: title.trim(), meta: meta.length ? meta.join(" · ").trim() : null };
}
