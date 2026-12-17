import { Triangle } from "lucide-react";
import { cn } from "@/utils/cn";

export interface Stat {
  label: string;
  value: string;
  // Tint of the old design's value bar. The redesign's "Stat tile" draws no tint; kept optional so the
  // dashboards' stat lists still type-check until their data drops it.
  tint?: string;
  // Change vs the previous period in percent; omitted when the caption is static.
  change?: number;
  // Arrow with no percentage; the whole caption takes the arrow colour (e.g. "▲ Curated by Dime Droppers").
  trend?: "up" | "down";
  caption: string;
}

interface StatCardProps extends Stat {
  // Keeps the label two lines tall, so a row of cards lines up even when some labels fit on one.
  twoLineTitle?: boolean;
}

// Figma "Stat tile": label, big value, caption on a faint bordered card. A zero value is faded
// (Figma's "Events 0"), so an empty count reads as "nothing yet" rather than a figure.
export default function StatCard({ label, value, change, trend, caption, twoLineTitle = false }: StatCardProps) {
  const up = change !== undefined ? change >= 0 : trend === "up";
  const showArrow = change !== undefined || trend !== undefined;
  return (
    // No backdrop blur: behind the card is only the already-blurred page background (`isolate` keeps its stacking context).
    <div className="h-full min-w-0 rounded-[16px] p-6 flex flex-col gap-2 isolate bg-white/[0.04] border border-white/[0.08]">
      <h3 className={cn("text-base font-medium leading-[1.21] text-white", twoLineTitle && "min-h-[2lh]")}>{label}</h3>
      <p
        className={cn(
          "font-display font-extrabold text-[48px] leading-[52px] text-white whitespace-nowrap truncate",
          value === "0" && "opacity-40"
        )}
      >
        {value}
      </p>
      <div className="mt-auto flex items-center gap-1 text-xs leading-[1.21] text-[#9a9aa5]">
        {showArrow && (
          <>
            <Triangle
              className={cn("size-2 shrink-0 fill-current", up ? "text-success" : "text-error rotate-180")}
              strokeWidth={0}
            />
            {change !== undefined && <span className={up ? "text-success" : "text-error"}>{`${change}%`}</span>}
          </>
        )}
        <span className={cn(trend && (up ? "text-success" : "text-error"))}>{caption}</span>
      </div>
    </div>
  );
}
