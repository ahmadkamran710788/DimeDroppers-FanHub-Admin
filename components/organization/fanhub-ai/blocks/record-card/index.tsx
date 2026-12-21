import type { ReactNode } from "react";
import CardFrame from "@/components/organization/fanhub-ai/card-frame";
import CardNote from "@/components/organization/fanhub-ai/card-note";
import KeyValueList from "@/components/organization/fanhub-ai/key-value-list";
import ProfileCard from "@/components/organization/fanhub-ai/blocks/profile-card";
import StatsCard from "@/components/organization/fanhub-ai/blocks/stats-card";
import { fieldLabel } from "@/components/organization/fanhub-ai/data";
import type { OrgRecordData, OrgRecordPreviewData } from "@/utils/types/organiser-agent";

const ACTION_LABEL: Record<string, string> = {
  create: "To add",
  update: "To change",
  remove: "To remove",
  created: "Added",
  updated: "Saved",
  removed: "Removed",
};


// Of the records that are only shown (action "viewed"), the ones made of numbers: shown as tiles.
const STATS_KIND = /overview|analytics|stats|sales|figures|summary|insight/i;
// The organization itself: shown with its logo, name and town at the top.
const PROFILE_KIND = /profile|organi[sz]ation/i;
// A record that only counts what a list next to it shows ({ count, records }).
const isCountOnly = (values: Record<string, unknown>) => {
  const keys = Object.keys(values);
  return keys.length > 0 && keys.every((key) => key === "count" || key === "records");
};

// A game recap: said under it when the AI couldn't write it (the text is the basic one)
// and when the game is still being played (the recap follows the score so far).
const RECAP_KIND = /recap/i;
const recapNotes = (values: Record<string, unknown>) => {
  const notes: string[] = [];
  if (String(values.recapStatus ?? "").toLowerCase() === "failed") {
    notes.push("The AI recap couldn't be written right now, so this is the basic recap.");
  }
  if (String(values.status ?? "").toLowerCase() === "live") {
    notes.push("This game is still live: the recap is based on the current score and may change.");
  }
  return notes;
};

interface RecordCardProps {
  // ORG_RECORD_PREVIEW (what will change, above Confirm / Cancel) or ORG_RECORD (the result).
  data: OrgRecordPreviewData | OrgRecordData;
  // Under the fields, e.g. the reply's Confirm / Cancel (Figma 8.3 puts them on the card).
  footer?: ReactNode;
}

// One record (Figma "Data card · Donation campaign · To change"): the fields a change will set, or the record after
// it, as label / value rows. Summaries show as number tiles.
export default function RecordCard({ data, footer }: RecordCardProps) {
  const preview = "fields" in data;
  const values = (preview ? data.fields : data.record) ?? {};
  const removal = data.action === "remove" || data.action === "removed";
  const countOnly = !preview && isCountOnly(values);
  // Only shown, nothing saved: no "Saved" / "Added" / "Removed" (those are for a real change).
  const readOnly = !preview && (data.action === "viewed" || ("readOnly" in data && data.readOnly === true) || countOnly);
  const zone = typeof data.timezone === "string" ? data.timezone : null;
  const stats = readOnly && (STATS_KIND.test(data.kind ?? "") || countOnly);
  const profile = readOnly && !stats && PROFILE_KIND.test(data.kind ?? "");
  const kindLabel = data.kind ? fieldLabel(data.kind) : "Record";
  const title = readOnly ? kindLabel : [kindLabel, ACTION_LABEL[data.action] ?? fieldLabel(data.action)].join(" · ");
  const recap = readOnly && RECAP_KIND.test(data.kind ?? "");
  // A recap's AI state is a note, not a detail row.
  const shown = recap ? Object.fromEntries(Object.entries(values).filter(([key]) => key !== "recapStatus")) : values;
  const notes = recap ? recapNotes(values) : [];

  return (
    <CardFrame
      title={title}
      tone={removal ? "danger" : "default"}
    >
      {stats ? (
        <StatsCard record={values} zone={zone} />
      ) : profile ? (
        <ProfileCard record={values} />
      ) : (
        <KeyValueList values={shown} zone={zone} />
      )}
      {preview && data.note && <CardNote>{data.note}</CardNote>}
      {notes.map((note) => (
        <CardNote key={note}>{note}</CardNote>
      ))}
      {footer}
    </CardFrame>
  );
}
