"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";
import Input from "@/components/common/input";
import Loader from "@/components/common/loader";
import Toggle from "@/components/common/toggle";
import type { EngagementSetting } from "@/components/organization/engagement/data";
import { cn } from "@/utils/cn";

// Rows per page the campaign tabs ask the API for (and page locally).
export const ENGAGEMENT_PAGE_SIZE = 10;

// Figma's columns: Campaign 266, Status, Multiplier 140, Participation and Visibility share what is left with
// Status, Actions 73.
const COLUMNS = "grid grid-cols-[266px_minmax(0,1fr)_140px_minmax(0,1fr)_minmax(0,1fr)_73px] @max-[1072px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_116px_minmax(0,1fr)_minmax(0,1fr)_66px]";
// The header and each row sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
const HEAD = ["Campaign", "Status", "Multiplier", "Participation Settings", "Visibility Settings", "Actions"];

// "2026-10-14" or a full ISO timestamp → "Oct 14, 2026".
const formatDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// Figma's "Interface / Checkbox_Check" with its Inter Medium 12/16 label, 4px apart.
function CheckOption({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="text"
      label={label}
      icon={<Checkbox checked={checked} variant="solid" />}
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className="min-w-0 gap-1 text-xs leading-4 text-white hover:text-white"
    />
  );
}

// The fields a row's switches change.
type SettingPatch = Partial<Pick<EngagementSetting, "active" | "multiplier" | "threshold" | "visibility">>;

interface SettingsTableProps {
  rows: EngagementSetting[];
  // Round icon before each campaign name (Overview); omitted for plain rows (Quests).
  icon?: (row: EngagementSetting) => ReactNode;
  // How the live date reads: "Live since May 1, 2025" (Overview) or "Live Activated May 1, 2025" (Quests).
  liveLabel?: "since" | "Activated";
  // Saves a change to the API; resolves false on failure so the row goes back. Rows without it
  // (sample Quests / Arcade) only change on this page.
  onSave?: (row: EngagementSetting, patch: SettingPatch) => Promise<boolean>;
  loading?: boolean;
}

// The Campaign Types table (Overview, Figma 13.1) and Available Quests (13.6): status, multiplier, participation
// threshold and visibility for each row. Rows seed local state, so give each table its own `key` when the rows
// change.
export default function SettingsTable({ rows, icon, liveLabel = "since", onSave, loading = false }: SettingsTableProps) {
  const [types, setTypes] = useState<EngagementSetting[]>(rows);
  // Thresholds being typed, saved when the field loses focus.
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const apply = (id: string, patch: SettingPatch) => setTypes((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  // Shows the change at once and puts the row back if the API refuses it (apiCall toasts why).
  const update = async (row: EngagementSetting, patch: SettingPatch) => {
    apply(row.id, patch);
    if (!onSave) return;
    const before = Object.fromEntries(Object.keys(patch).map((k) => [k, row[k as keyof SettingPatch]])) as SettingPatch;
    if (!(await onSave(row, patch))) apply(row.id, before);
  };

  const saveThreshold = (row: EngagementSetting) => {
    const draft = drafts[row.id];
    if (draft === undefined) return;
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[row.id];
      return next;
    });
    const threshold = draft.trim() === "" ? null : Math.max(0, Math.round(Number(draft)) || 0);
    if (threshold !== row.threshold) void update(row, { threshold });
  };

  return (
    <div className="overflow-x-auto" data-stack="wide">
      <div data-table>
        <div data-head className={cn(COLUMNS, "h-10 bg-[#ffffff14]", RULE)}>
          {HEAD.map((h) => (
            <div key={h} className="px-2 flex items-center">
              <span className="text-xs font-medium leading-4 uppercase text-white whitespace-nowrap @max-[1072px]:whitespace-normal">{h}</span>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader />
          </div>
        ) : types.length === 0 ? (
          <p className="py-12 text-center text-sm text-white/40">Nothing to show.</p>
        ) : (
          types.map((t) => (
            <div key={t.id} data-row className={cn(COLUMNS, "min-h-[101px] bg-[#ffffff0a] text-xs text-white", RULE)}>
              <div data-main className="min-w-0 px-2 py-4 flex items-center gap-2">
                {icon && (
                  <span className="size-10 shrink-0 rounded-full bg-[#ffffff26] flex items-center justify-center">{icon(t)}</span>
                )}
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <p className="font-medium leading-4">{t.name}</p>
                  {/* Beside an icon Figma wraps the description at 182px. */}
                  <p className={cn("leading-[19px] text-white/40", icon && "max-w-[182px] @max-[800px]:max-w-none")}>{t.description}</p>
                </div>
              </div>

              <div data-label="Status" className="min-w-0 px-2 py-4 flex flex-col items-start justify-center gap-2">
                <Toggle
                  label={t.active ? "Active" : "Inactive"}
                  checked={t.active}
                  onChange={(active) => void update(t, { active })}
                  labelPosition="right"
                  className="gap-1"
                  labelClassName="text-xs font-medium leading-4"
                  disabled={t.statusLocked}
                />
                <p className="h-6 flex items-center gap-1 leading-[19px] whitespace-nowrap @max-[1072px]:h-auto @max-[1072px]:min-h-6 @max-[1072px]:flex-wrap @max-[1072px]:gap-y-0 @max-[1072px]:whitespace-normal">
                  {t.active ? (
                    <>
                      <span className="flex items-center gap-1 text-success">
                        <span className="size-2 rounded-full bg-success" />
                        {/* Figma's 24px "Live" box, so the date starts at the same spot whatever the font's width. */}
                        <span className="w-6">Live</span>
                      </span>
                      {t.liveSince && `${liveLabel} ${formatDate(t.liveSince)}`}
                    </>
                  ) : (
                    <span className="text-white/50">Paused</span>
                  )}
                </p>
              </div>

              <div data-label="Multiplier" className="min-w-0 px-2 py-4 flex flex-col items-start justify-center gap-2">
                <CheckOption
                  label="Multiplier"
                  checked={t.multiplier}
                  onChange={(multiplier) => void update(t, { multiplier })}
                  disabled={t.statusLocked}
                />
                {/* Figma keeps the row's "2X Points" pill here, hidden; its 24px keeps the checkbox above the middle. */}
                {t.multiplierNote ? (
                  <span className="min-h-6 leading-[19px] text-white/50">{t.multiplierNote}</span>
                ) : (
                  <span aria-hidden className="h-6 @max-[800px]:hidden" />
                )}
              </div>

              <div data-label="Participation settings" data-wide className="min-w-0 px-2 py-4 flex flex-col items-start justify-center gap-1">
                {t.thresholdNote ? (
                  <>
                    <p className="font-medium leading-4">N/A</p>
                    <p className="leading-[19px]">{t.thresholdNote}</p>
                  </>
                ) : (
                  // The field above its caption, as Figma draws it.
                  <Input
                    label="Min. Participation Threshold"
                    name={`threshold-${t.id}`}
                    type="number"
                    value={drafts[t.id] ?? (t.threshold === null ? "" : String(t.threshold))}
                    placeholder="None"
                    onChange={(e) => {
                      const value = e.target.value;
                      if (onSave) setDrafts((prev) => ({ ...prev, [t.id]: value }));
                      else apply(t.id, { threshold: Math.max(0, Number(value) || 0) });
                    }}
                    onBlur={() => saveThreshold(t)}
                    className="flex-col-reverse gap-1"
                    labelClassName="text-xs font-medium leading-4 text-white"
                    inputClassName="w-[88px]"
                    disabled={t.statusLocked}
                  />
                )}
              </div>

              <div data-label="Visibility settings" data-wide className="min-w-0 px-2 py-4 flex flex-col items-start justify-center gap-1">
                <CheckOption
                  label={t.visibilityLabel}
                  checked={t.visibility}
                  onChange={(visibility) => void update(t, { visibility })}
                  disabled={t.statusLocked}
                />
                <p className="leading-[19px]">{t.visibilityHint}</p>
              </div>

              <div data-menu className="px-2 py-4 flex items-center justify-center">
                <Button
                  variant="glass"
                  icon={<Image src="/icons/icon-settings.svg" alt="" width={24} height={24} className="size-6" />}
                  aria-label={`${t.name} settings`}
                  // Per-type settings pages aren't designed yet.
                  onClick={() => toast("Coming soon.")}
                  className="w-[50px]"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
