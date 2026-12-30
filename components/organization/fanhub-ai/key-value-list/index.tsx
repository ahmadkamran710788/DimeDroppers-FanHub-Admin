import {
  UUID,
  fieldLabel,
  formatField,
  isRecord,
  present,
  recordText,
  zoneLabel,
  zoneOf,
} from "@/components/organization/fanhub-ai/data";
import { STATUS_FIELD_KEYS } from "@/components/organization/fanhub-ai/item-summary";
import StatusChip from "@/components/organization/fanhub-ai/status-chip";
import { cn } from "@/utils/cn";

type Values = Record<string, unknown>;

interface KeyValueListProps {
  values: Values;
  // The card's zone (the organisation's), for times of a record without its own `timezone`.
  zone?: string | null;
  // Leave out fields with nothing in them (a profile's empty mascot), instead of showing "—".
  hideEmpty?: boolean;
  // Show the record's own time zone as a row ("Time zone: ET"), as the profile does. Otherwise it only labels
  // the times.
  showZone?: boolean;
  className?: string;
}

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const ADDRESS_KEYS = ["street", "line1", "line2", "city", "state", "zip", "postalCode", "country"];
// Platform names the plain split reads badly ("tiktok" → "Tiktok").
const PLATFORM: Record<string, string> = {
  x: "X",
  tiktok: "TikTok",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  instagram: "Instagram",
};

const isUrl = (value: unknown): value is string => typeof value === "string" && /^https?:\/\/\S+$/i.test(value);
const isColor = (value: unknown): value is string => typeof value === "string" && HEX_COLOR.test(value);
const isPlainList = (value: unknown): value is (string | number)[] =>
  Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === "string" || typeof v === "number");
const isRecordList = (value: unknown): value is Values[] => Array.isArray(value) && value.length > 0 && value.every(isRecord);
// Each filled value passes the test (an empty record doesn't count).
const every = (record: Values, test: (value: unknown) => boolean) => {
  const filled = Object.values(record).filter(present);
  return filled.length > 0 && filled.every(test);
};

const platformLabel = (key: string) => PLATFORM[key.toLowerCase()] ?? fieldLabel(key);

// "https://www.facebook.com/team/" → "facebook.com/team".
function shortUrl(url: string): string {
  try {
    const { hostname, pathname } = new URL(url);
    const path = pathname.replace(/\/+$/, "");
    return `${hostname.replace(/^www\./, "")}${path}`;
  } catch {
    return url;
  }
}

const LINK_CLASS = "text-[#c9b8ff] underline underline-offset-2 break-all hover:text-white";

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {children}
    </a>
  );
}

function Swatch({ color, label }: { color: string; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-4 shrink-0 rounded-full border border-white/25" style={{ background: color }} aria-hidden="true" />
      <span>{label ? `${label} ${color}` : color}</span>
    </span>
  );
}

// A person's details ({ name, role, email, phone }) on one line, the email and phone as links to write or call.
function ContactLine({ record }: { record: Values }) {
  const parts = Object.entries(record).filter(([, v]) => typeof v === "string" && v.trim());
  return (
    <span className="flex flex-wrap gap-x-2 gap-y-0.5">
      {parts.map(([key, v], i) => {
        const value = (v as string).trim();
        const link =
          key === "email" ? `mailto:${value}` : key === "phone" ? `tel:${value.replace(/[^\d+]/g, "")}` : null;
        return (
          <span key={key} className="inline-flex max-w-full gap-2">
            {i > 0 && <span className="text-white/30" aria-hidden="true">·</span>}
            {link ? (
              <a href={link} className={LINK_CLASS}>
                {value}
              </a>
            ) : (
              value
            )}
          </span>
        );
      })}
    </span>
  );
}

const CONTACT_KEYS = ["name", "role", "title", "email", "phone"];
const isContact = (record: Values) =>
  Object.keys(record).length > 0 &&
  Object.keys(record).every((key) => CONTACT_KEYS.includes(key)) &&
  ("email" in record || "phone" in record);

// A change the confirm card shows as before → after ("$745 → $1,000"): { from, to } (or old / new, before / after).
const CHANGE_KEYS: [string, string][] = [
  ["from", "to"],
  ["old", "new"],
  ["before", "after"],
];
const changeOf = (value: unknown): [unknown, unknown] | null => {
  if (!isRecord(value)) return null;
  const keys = Object.keys(value);
  const pair = CHANGE_KEYS.find(([a, b]) => keys.length === 2 && a in value && b in value);
  return pair ? [value[pair[0]], value[pair[1]]] : null;
};

// One value: a change as before → after (the old one struck through, the new one in Semi Bold 16/24), a status as its chip, a link as a short link, a colour as a swatch, money as money, a list (ticket
// types, teams) as chips, an address or a contact as one line, social links as link chips (empty ones as
// "not added"), anything else as text.
function FieldValue({ name, value, zone }: { name: string; value: unknown; zone: string | null }) {
  const change = changeOf(value);
  if (change) {
    return (
      <span className="flex flex-wrap items-center gap-2">
        <span className="line-through text-[#ffffff80]">{formatField(name, change[0], zone)}</span>
        <span className="text-[#ffffff80]" aria-label="changes to">
          →
        </span>
        <span className="text-base font-semibold leading-6 text-white">{formatField(name, change[1], zone)}</span>
      </span>
    );
  }
  if (STATUS_FIELD_KEYS.has(name) && typeof value === "string" && value) return <StatusChip status={value} />;
  if (isUrl(value)) return <ExternalLink href={value}>{shortUrl(value)}</ExternalLink>;
  if (isColor(value)) return <Swatch color={value} />;
  if (isPlainList(value) || isRecordList(value)) {
    return (
      <span className="flex flex-wrap gap-1.5">
        {value.map((v, i) => (
          <span key={i} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs text-white">
            {isRecord(v) ? recordText(v, zone) : formatField(name, v, zone)}
          </span>
        ))}
      </span>
    );
  }
  if (isRecord(value)) {
    if (every(value, isUrl)) {
      return (
        <span className="flex flex-wrap gap-1.5">
          {/* The ones added first, then the ones still missing. */}
          {Object.entries(value)
            .sort(([, a], [, b]) => Number(isUrl(b)) - Number(isUrl(a)))
            .map(([key, url]) =>
              isUrl(url) ? (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={url}
                  className="rounded-full border border-[#8b6dff]/40 bg-[#8b6dff]/10 px-2.5 py-0.5 text-xs text-[#e2d8ff] hover:bg-[#8b6dff]/25"
                >
                  {platformLabel(key)}
                </a>
              ) : (
                <StatusChip key={key} status="not added" label={`${platformLabel(key)} not added`} className="h-auto py-0.5 text-xs" />
              )
            )}
        </span>
      );
    }
    if (every(value, isColor)) {
      return (
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {Object.entries(value).map(([key, color]) =>
            isColor(color) ? <Swatch key={key} color={color} label={fieldLabel(key)} /> : null
          )}
        </span>
      );
    }
    if (isContact(value)) return <ContactLine record={value} />;
    const keys = Object.keys(value);
    if (keys.length > 0 && keys.every((key) => ADDRESS_KEYS.includes(key))) {
      const part = (key: string) => (typeof value[key] === "string" ? (value[key] as string).trim() : "");
      const region = [part("state"), part("zip") || part("postalCode")].filter(Boolean).join(" ");
      const line = [part("street") || part("line1"), part("line2"), part("city"), region, part("country")].filter(Boolean);
      if (line.length) return <>{line.join(", ")}</>;
    }
  }
  return <>{formatField(name, value, zone)}</>;
}

// A record's fields as label / value rows, in the order the API sent them. Its timezone goes with the times it
// belongs to, not on a row of its own (unless `showZone`); ids (UUIDs) mean nothing to the organiser and are left out.
export default function KeyValueList({ values, zone = null, hideEmpty = false, showZone = false, className }: KeyValueListProps) {
  const own = zoneOf(values, zone);
  const entries = Object.entries(values)
    .filter(
      ([key, value]) =>
        !(key === "timezone" && !showZone) &&
        !(typeof value === "string" && UUID.test(value)) &&
        !(hideEmpty && (!present(value) || (isRecord(value) && !Object.values(value).some(present))))
    )
    .map(([key, value]): [string, unknown] =>
      key === "timezone" && typeof value === "string" && value ? [key, zoneLabel(value)] : [key, value]
    );
  if (entries.length === 0) return <p className="text-xs leading-[19px] text-[#ffffff80]">No details.</p>;
  // Narrow phones: the label over its value, so the value has the card's width.
  // Figma "Field · …": a 128px #ffffff99 label and the value 16px after it, Regular 14/20, 16px between rows.
  return (
    <dl className={cn("grid grid-cols-[minmax(0,128px)_minmax(0,1fr)] max-[480px]:grid-cols-1 gap-4 max-[480px]:gap-3 text-sm leading-5", className)}>
      {entries.map(([key, value]) => (
        <div key={key} className="contents max-[480px]:flex max-[480px]:flex-col max-[480px]:gap-0.5">
          <dt className="text-[#ffffff99] break-words">{fieldLabel(key)}</dt>
          <dd className="min-w-0 text-white break-words">
            <FieldValue name={key} value={value} zone={own} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
