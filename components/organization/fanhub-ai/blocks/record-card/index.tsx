import { CircleCheck, Pencil, Plus, Trash2, TriangleAlert } from "lucide-react";
import CardFrame from "@/components/organization/fanhub-ai/card-frame";
import KeyValueList from "@/components/organization/fanhub-ai/key-value-list";
import ProfileCard from "@/components/organization/fanhub-ai/blocks/profile-card";
import StatsCard from "@/components/organization/fanhub-ai/blocks/stats-card";
import { fieldLabel } from "@/components/organization/fanhub-ai/data";
import type { OrgRecordData, OrgRecordPreviewData } from "@/utils/types/organiser-agent";
import { cn } from "@/utils/cn";

const ACTION_LABEL: Record<string, string> = {
  create: "To add",
  update: "To change",
  remove: "To remove",
  created: "Added",
  updated: "Saved",
  removed: "Removed",
};

// The icon and colour of each action: violet for a change still to confirm, green once done, red for a removal.
const ACTION_ICON: Record<string, { icon: typeof Plus; className: string }> = {
  create: { icon: Plus, className: "bg-[#8b6dff]/20 text-[#d9ccff]" },
  update: { icon: Pencil, className: "bg-[#8b6dff]/20 text-[#d9ccff]" },
  remove: { icon: Trash2, className: "bg-[#3d1717] text-[#ff9c9c]" },
  created: { icon: CircleCheck, className: "bg-[#1d3a1e] text-[#a3e3a5]" },
  updated: { icon: CircleCheck, className: "bg-[#1d3a1e] text-[#a3e3a5]" },
  removed: { icon: Trash2, className: "bg-[#3d1717] text-[#ff9c9c]" },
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

interface RecordCardProps {
  // ORG_RECORD_PREVIEW (what will change, above Confirm / Cancel) or ORG_RECORD (the result).
  data: OrgRecordPreviewData | OrgRecordData;
}

// One record: the fields a change will set, or the record after it. Summaries show as number tiles.
export default function RecordCard({ data }: RecordCardProps) {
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
  const action = readOnly ? undefined : ACTION_ICON[data.action];
  const Icon = action?.icon;

  return (
    <CardFrame
      title={title}
      tone={removal ? "danger" : "default"}
      icon={
        Icon && (
          <span className={cn("size-6 rounded-full flex items-center justify-center", action?.className)}>
            <Icon className="size-3.5" aria-hidden="true" />
          </span>
        )
      }
      aside={
        preview && (
          <span className="shrink-0 rounded-full border border-[#8b6dff]/40 bg-[#8b6dff]/15 px-2 py-0.5 text-[11px] font-medium text-[#d9ccff]">
            Not saved yet
          </span>
        )
      }
    >
      {stats ? (
        <StatsCard record={values} zone={zone} />
      ) : profile ? (
        <ProfileCard record={values} />
      ) : (
        <KeyValueList values={values} zone={zone} />
      )}
      {preview && data.note && (
        <p className="flex items-start gap-2 rounded-[6px] bg-[#3d2a12] px-3 py-2 text-xs text-[#ffc999]">
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
          <span>{data.note}</span>
        </p>
      )}
    </CardFrame>
  );
}
