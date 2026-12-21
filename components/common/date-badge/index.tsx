import { cn } from "@/utils/cn";

interface DateBadgeProps {
  // Already formatted, e.g. "11", "JAN", "MON".
  day: string;
  month: string;
  weekday?: string;
  className?: string;
}

// Figma's date block in the Schedule table: the day in the display face over the month and weekday,
// on a faint 8px-rounded tile. The lines overlap by 4px, as in the design.
export default function DateBadge({ day, month, weekday, className }: DateBadgeProps) {
  return (
    <div className={cn("shrink-0 flex items-center px-2 py-1 rounded-[8px] bg-white/[0.08] text-white uppercase", className)}>
      <div className="min-w-[30px] flex flex-col items-center">
        {/* Figma: the day on a 36px line, then 16px Medium lines, each pulled up 4px (a 68px tile). */}
        <span className="-mb-1 font-display font-extrabold text-[28px] leading-9">{day}</span>
        <span className={cn("text-xs font-medium leading-4", weekday && "-mb-1")}>{month}</span>
        {weekday && <span className="text-xs font-medium leading-4">{weekday}</span>}
      </div>
    </div>
  );
}
