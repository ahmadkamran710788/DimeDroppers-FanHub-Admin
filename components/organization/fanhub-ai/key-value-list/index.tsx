import { fieldLabel, formatValue, zoneOf } from "@/components/organization/fanhub-ai/data";
import { STATUS_FIELD_KEYS } from "@/components/organization/fanhub-ai/item-summary";
import StatusChip from "@/components/organization/fanhub-ai/status-chip";
import { cn } from "@/utils/cn";

type Values = Record<string, unknown>;

interface KeyValueListProps {
  values: Values;
  // Leave out fields with nothing in them (a profile's empty mascot), instead of showing "—".
  hideEmpty?: boolean;
  className?: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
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

const isRecord = (value: unknown): value is Values => typeof value === "object" && value !== null && !Array.isArray(value);
const isEmpty = (value: unknown) =>
  value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
const isUrl = (value: unknown): value is string => typeof value === "string" && /^https?:\/\/\S+$/i.test(value);
const isColor = (value: unknown): value is string => typeof value === "string" && HEX_COLOR.test(value);
const isPlainList = (value: unknown): value is (string | number)[] =>
  Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === "string" || typeof v === "number");
// Each filled value passes the test (an empty record doesn't count).
const every = (record: Values, test: (value: unknown) => boolean) => {
  const filled = Object.values(record).filter((v) => !isEmpty(v));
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

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#c9b8ff] underline underline-offset-2 break-all hover:text-white"
    >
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

// One value: a status as its chip, a list (ticket types, teams) as chips, a link as a short link, a colour as a
// swatch, an address as one line, social links as link chips (empty ones as "not added"), anything else as text.
function FieldValue({ name, value, zone }: { name: string; value: unknown; zone: string | null }) {
  if (STATUS_FIELD_KEYS.has(name) && typeof value === "string" && value) return <StatusChip status={value} />;
  if (isUrl(value)) return <ExternalLink href={value}>{shortUrl(value)}</ExternalLink>;
  if (isColor(value)) return <Swatch color={value} />;
  if (isPlainList(value)) {
    return (
      <span className="flex flex-wrap gap-1.5">
        {value.map((v, i) => (
          <span key={`${v}-${i}`} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs text-white">
            {formatValue(v, zone)}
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
    const keys = Object.keys(value);
    if (keys.length > 0 && keys.every((key) => ADDRESS_KEYS.includes(key))) {
      const part = (key: string) => (typeof value[key] === "string" ? (value[key] as string).trim() : "");
      const region = [part("state"), part("zip") || part("postalCode")].filter(Boolean).join(" ");
      const line = [part("street") || part("line1"), part("line2"), part("city"), region, part("country")].filter(Boolean);
      if (line.length) return <>{line.join(", ")}</>;
    }
  }
  return <>{formatValue(value, zone)}</>;
}

// A record's fields as label / value rows, in the order the API sent them. Its timezone label goes with the
// times it belongs to, not on a row of its own; ids (UUIDs) mean nothing to the organiser and are left out.
export default function KeyValueList({ values, hideEmpty = false, className }: KeyValueListProps) {
  const zone = zoneOf(values);
  const entries = Object.entries(values).filter(
    ([key, value]) =>
      !(key === "timezone" && zone) &&
      !(typeof value === "string" && UUID.test(value)) &&
      !(hideEmpty && (isEmpty(value) || (isRecord(value) && Object.values(value).every(isEmpty))))
  );
  if (entries.length === 0) return <p className="text-xs text-white/50">No details.</p>;
  return (
    <dl className={cn("grid grid-cols-[minmax(0,150px)_minmax(0,1fr)] text-[13px]", className)}>
      {entries.map(([key, value]) => (
        <div key={key} className="contents [&:not(:last-child)>*]:border-b [&>*]:border-white/5">
          <dt className="py-2 pr-4 text-white/55 break-words">{fieldLabel(key)}</dt>
          <dd className="py-2 text-white break-words">
            <FieldValue name={key} value={value} zone={zone} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
