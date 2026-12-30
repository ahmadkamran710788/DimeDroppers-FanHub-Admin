import { cn } from "@/utils/cn";

interface DateBadgeProps {
  // Already formatted, e.g. "11", "JAN", "MON".
  day: string;
  month: string;
  weekday?: string;
  // The School Dashboard's newer tile (46x76): 4px in, the lines one under the other. Off by default, so the Schedule
  // and Requests tables keep theirs.
  spaced?: boolean;
  className?: string;
}

// Figma's date block in the Schedule table: the day in the display face over the month and weekday,
// on a faint 8px-rounded tile. The lines overlap by 4px, as in the design.
export default function DateBadge({ day, month, weekday, spaced = false, className }: DateBadgeProps) {
  return (
    <div className={cn("shrink-0 flex items-center rounded-[8px] bg-white/[0.08] text-white uppercase", spaced ? "p-1" : "px-2 py-1", className)}>
      <div className={cn("flex flex-col items-center", spaced ? "min-w-[38px]" : "min-w-[30px]")}>
        {/* Figma: the day on a 36px line, then 16px Medium lines, each pulled up 4px (a 68px tile). */}
        <span className={cn("font-display font-extrabold text-[28px] leading-9", !spaced && "-mb-1")}>{day}</span>
        <span className={cn("text-xs font-medium leading-4", weekday && !spaced && "-mb-1")}>{month}</span>
        {weekday && <span className="text-xs font-medium leading-4">{weekday}</span>}
      </div>
    </div>
  );
}
