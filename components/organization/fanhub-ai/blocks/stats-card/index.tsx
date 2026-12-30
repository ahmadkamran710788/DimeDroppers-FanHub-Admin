import { fieldLabel, formatField, formatValue, isRecord } from "@/components/organization/fanhub-ai/data";
import { goalOf, progressOf, type Progress } from "@/components/organization/fanhub-ai/item-summary";
import ProgressBar from "@/components/organization/fanhub-ai/progress-bar";
import { cn } from "@/utils/cn";

type Values = Record<string, unknown>;

interface Tile {
  key: string;
  label: string;
  value: string;
  // What the number is made of, under it ("1 active · 1 ended").
  note: string | null;
}

interface Section {
  key: string;
  label: string | null;
  tiles: Tile[];
  goals: (Progress & { key: string; label: string })[];
  // Longer text, lists and nested records, as plain lines.
  lines: { key: string; label: string; value: string }[];
}

// A tile holds a short value; anything longer goes on a line of its own.
const TILE_MAX = 24;
const PROSE_KEYS = /^(note|notes|summary|message|description)$/i;

// Older replies: "2 (1 active · 1 ended)" or "$1,028.00 from 11 donations": the number leads, the rest explains it.
const LEADING_NUMBER = /^(\$?-?\d[\d,]*(?:\.\d+)?%?)\s*(?:\((.+)\)|([a-z].*))$/i;

function splitValue(text: string): { value: string; note: string | null } {
  const match = LEADING_NUMBER.exec(text.trim());
  return match ? { value: match[1], note: (match[2] ?? match[3]).trim() } : { value: text, note: null };
}

// A goal, as numbers ({ currentUsd, goalUsd, percent }) or as older text ("$460.00 of $1,500.00 (31%)").
const goalIn = (value: unknown): Progress | null => (isRecord(value) ? goalOf(value) : progressOf(value));

function sectionOf(key: string, label: string | null, values: Values, zone: string | null): Section {
  const section: Section = { key, label, tiles: [], goals: [], lines: [] };
  for (const [k, v] of Object.entries(values)) {
    if (v === null || v === undefined || v === "") continue;
    const goal = goalIn(v);
    if (goal) section.goals.push({ ...goal, key: k, label: fieldLabel(k) });
    else if (typeof v === "number" || typeof v === "boolean") {
      section.tiles.push({ key: k, label: fieldLabel(k), value: formatField(k, v, zone), note: null });
    } else if (typeof v === "string" && PROSE_KEYS.test(k)) {
      // A sentence, not a figure, even when it starts with a number ("1 paid order has no tickets…").
      section.lines.push({ key: k, label: fieldLabel(k), value: v });
    } else if (typeof v === "string") {
      const split = splitValue(formatValue(v, zone));
      if (split.note !== null || split.value.length <= TILE_MAX) section.tiles.push({ key: k, label: fieldLabel(k), ...split });
      else section.lines.push({ key: k, label: fieldLabel(k), value: split.value });
    } else if (!(Array.isArray(v) && v.length === 0)) {
      section.lines.push({ key: k, label: fieldLabel(k), value: formatValue(v, zone) });
    }
  }
  return section;
}

interface StatsCardProps {
  record: Values;
  // The card's zone (the organisation's), for its dates.
  zone?: string | null;
}

// A read-only summary (the overview, fundraising figures, analytics): its numbers as tiles, goals as progress
// bars, and each nested group ("Games", "Tickets") as a section of its own.
export default function StatsCard({ record, zone = null }: StatsCardProps) {
  // A nested goal ("activeGoal") is a bar with the main numbers, not a section.
  const isGroup = (value: unknown): value is Values => isRecord(value) && !goalOf(value);
  const main = Object.fromEntries(Object.entries(record).filter(([, v]) => !isGroup(v)));
  const sections = [
    sectionOf("main", null, main, zone),
    ...Object.entries(record)
      .filter((entry): entry is [string, Values] => isGroup(entry[1]))
      .map(([key, values]) => sectionOf(key, fieldLabel(key), values, zone)),
  ].filter((s) => s.tiles.length + s.goals.length + s.lines.length > 0);

  if (sections.length === 0) return <p className="text-xs text-white/50">No details.</p>;

  return (
    <div className="flex flex-col gap-4">
      {sections.map((section) => (
        <section key={section.key} className="flex flex-col gap-2">
          {section.label && <h5 className="text-xs font-semibold text-white/70">{section.label}</h5>}
          {section.tiles.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {section.tiles.map((tile) => (
                <div key={tile.key} className={cn(
                    "min-w-0 rounded-[12px] border border-white/10 bg-white/[0.04] p-3.5 max-sm:p-3 flex flex-col gap-1.5",
                    // Narrow phones: a figure too long for half the card ("$1,060,195.00") takes a row of its own.
                    tile.value.length > 6 && "max-[420px]:col-span-2"
                  )}
                >
                  <span className="text-xs font-medium text-white/60 break-words">{tile.label}</span>
                  {/* A long amount ("$1,060,195.00") steps down a size instead of breaking mid-number. */}
                  <span
                    className={cn(
                      "font-bold leading-none text-white tabular-nums break-words",
                      tile.value.length > 10 ? "text-lg sm:text-xl" : "text-2xl"
                    )}
                  >
                    {tile.value}
                  </span>
                  {tile.note && <span className="text-xs text-white/50 break-words">{tile.note}</span>}
                </div>
              ))}
            </div>
          )}
          {section.goals.map((goal) => (
            <div key={goal.key} className="rounded-[12px] border border-white/10 bg-white/[0.04] p-3.5 flex flex-col gap-2.5">
              <span className="text-xs font-medium text-white/60">{goal.label}</span>
              <ProgressBar progress={goal} label={goal.label} />
            </div>
          ))}
          {section.lines.length > 0 && (
            <dl className="flex flex-col text-xs">
              {section.lines.map((line) => (
                <div key={line.key} className="flex gap-3 py-1.5 border-b border-white/5 last:border-0">
                  <dt className="w-[140px] max-sm:w-[88px] shrink-0 text-white/55">{line.label}</dt>
                  <dd className="min-w-0 text-white break-words">{line.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      ))}
    </div>
  );
}
