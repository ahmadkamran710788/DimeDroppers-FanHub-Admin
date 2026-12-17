import type { ReactNode } from "react";
import ProgressBar from "@/components/common/progress-bar";
import { cn } from "@/utils/cn";

interface SummaryTileProps {
  // 40px icon (or a 64px image) inside the dark 64px circle.
  icon: ReactNode;
  // Muted line on top, e.g. "Data Quality Score".
  label: string;
  // Bold line under it, e.g. "98% Excellent".
  value: ReactNode;
  // 0–100: draws the green bar under the value (Figma's Data Quality Score).
  percent?: number;
  className?: string;
}

// Figma Import summary row: a dark round icon, a muted label and a bold value, optionally a progress bar.
export default function SummaryTile({ icon, label, value, percent, className }: SummaryTileProps) {
  return (
    <div className={cn("rounded-[8px] p-4 flex items-center gap-4 isolate bg-white/[0.05]", className)}>
      <div className="size-16 shrink-0 rounded-full overflow-hidden bg-black/40 flex items-center justify-center">{icon}</div>
      <div className="flex-1 min-w-0 flex flex-col gap-2 text-white">
        <span className="text-sm leading-5 opacity-40">{label}</span>
        <span className="text-base font-semibold leading-6">{value}</span>
        {percent !== undefined && (
          <ProgressBar percent={percent} ariaLabel={label} className="bg-black/40" barClassName="bg-success" />
        )}
      </div>
    </div>
  );
}
