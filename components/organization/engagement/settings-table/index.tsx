import type { ReactNode } from "react";
import Image from "next/image";
import Checkbox from "@/components/common/checkbox";
import Loader from "@/components/common/loader";
import type { EngagementSetting } from "@/components/organization/engagement/data";
import { cn } from "@/utils/cn";

// Rows per page the campaign tabs ask the API for (and page locally).
export const ENGAGEMENT_PAGE_SIZE = 10;

// Figma 13.1 / 13.6: Campaign 266, Multiplier 140, and Status, Participation and Visibility sharing the rest (222
// each at 1072). With less than 800px of room each row becomes a card (globals.css).
const COLUMNS =
  "grid grid-cols-[266px_minmax(0,1fr)_140px_minmax(0,1fr)_minmax(0,1fr)] @max-[1072px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_120px_minmax(0,1fr)_minmax(0,1fr)]";
// The header and each row sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
const HEAD = ["Campaign", "Status", "Multiplier", "Participation Settings", "Visibility Settings"];
// Figma's "Captions" second lines: Inter Regular 14/19 at 60%.
const HINT = "text-sm leading-[19px] opacity-60";

// Figma's "Interface / Checkbox_Check" before a 14px label, 4px apart, the pair at 60%; an outline when off.
function Checked({ label, checked = true, line }: { label: string; checked?: boolean; line: string }) {
  return (
    <span className="flex items-center gap-1 opacity-60">
      <Checkbox checked={checked} variant="solid" />
      <span className={cn("text-sm", line)}>{label}</span>
    </span>
  );
}

interface SettingsTableProps {
  rows: EngagementSetting[];
  // Round icon before each campaign name (Overview); omitted for plain rows (Quests).
  icon?: (row: EngagementSetting) => ReactNode;
  loading?: boolean;
}

// The Campaign Types table (Overview, Figma 13.1) and Available Quests (13.6). Dime Droppers sets these, so the
// table only shows them: status, whether the multiplier applies, the participation threshold and what fans see.
export default function SettingsTable({ rows, icon, loading = false }: SettingsTableProps) {
  // The name, Applied, N/A and the visibility label: Medium 14/16 on 13.1, Regular 14/20 on 13.6.
  const line = icon ? "font-medium leading-4" : "leading-5";
  return (
    <div className="overflow-x-auto" data-stack="wide">
      <div data-table>
        <div data-head className={cn(COLUMNS, "h-10 bg-[#ffffff14]", RULE)}>
          {HEAD.map((h) => (
            <div key={h} className="px-2 flex items-center">
              <span className="text-sm font-medium leading-4 uppercase text-white whitespace-nowrap @max-[1072px]:whitespace-normal">{h}</span>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader />
          </div>
        ) : rows.length === 0 ? (
          <p className="py-12 text-center text-sm text-white/40">Nothing to show.</p>
        ) : (
          rows.map((t) => (
            // Cells are 8px in top and bottom: Figma's rows are 101px whatever they hold, its 16px padding giving way to
            // a three-line description or the threshold box with its two-line caption, which stay centred.
            <div key={t.id} data-row className={cn(COLUMNS, "min-h-[101px] bg-[#ffffff0a] text-sm text-white", RULE)}>
              <div data-main className="min-w-0 px-2 py-2 flex items-center gap-2">
                {icon && (
                  <span className="size-10 shrink-0 rounded-full bg-[#ffffff26] backdrop-blur-[10px] flex items-center justify-center">
                    {icon(t)}
                  </span>
                )}
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <p className={line}>{t.name}</p>
                  {/* Beside an icon Figma wraps the description at 182px, at 40%. */}
                  <p className={cn("leading-[19px] opacity-40", icon && "max-w-[182px] @max-[800px]:max-w-none")}>{t.description}</p>
                </div>
              </div>

              <div data-label="Status" className="min-w-0 px-2 py-2 flex items-center">
                <span className="flex items-center gap-2">
                  <Image
                    src={t.active ? "/icons/icon-check-circle-outline-24.svg" : "/icons/icon-x-circle-24.svg"}
                    alt=""
                    width={24}
                    height={24}
                    className="size-6 shrink-0"
                  />
                  <span className={cn("leading-5", !t.active && "opacity-70")}>{t.active ? "Active" : "Inactive"}</span>
                </span>
              </div>

              <div data-label="Multiplier" className="min-w-0 px-2 py-2 flex flex-col items-start justify-center gap-1">
                {t.multiplier ? (
                  <>
                    <Checked label="Applied" line={line} />
                    {t.multiplierDetail && <p className={HINT}>{t.multiplierDetail}</p>}
                  </>
                ) : (
                  <p className="font-medium leading-4 opacity-60">No multiplier</p>
                )}
              </div>

              <div data-label="Participation settings" data-wide className="min-w-0 px-2 py-2 flex flex-col items-start justify-center gap-1">
                {t.thresholdNote ? (
                  <>
                    <p className={cn("opacity-60", line)}>N/A</p>
                    <p className={HINT}>{t.thresholdNote}</p>
                  </>
                ) : (
                  <>
                    {/* Figma's read-only "input-base": 88×48, the number at 60%. */}
                    <span className="w-[88px] h-12 px-4 py-3 rounded-[8px] bg-[#ffffff1f] backdrop-blur-[32px] flex items-center">
                      <span className="text-base font-medium leading-6 opacity-60">{t.threshold ?? "—"}</span>
                    </span>
                    <p className="max-w-[178px] font-medium leading-4 opacity-60">Min. Participation Threshold</p>
                  </>
                )}
              </div>

              <div data-label="Visibility settings" data-wide className="min-w-0 px-2 py-2 flex flex-col items-start justify-center gap-1">
                <Checked label={t.visibilityLabel} checked={t.visibility} line={line} />
                <p className={HINT}>{t.visibilityHint}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
