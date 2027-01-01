import { PHONE_CARD_PADDING } from "@/components/common/stat-grid";
import { cn } from "@/utils/cn";

export interface BadgeStat {
  label: string;
  value: number | string;
  caption: string;
  // Background of the value badge (e.g. a translucent brand tint).
  tint: string;
}

// Stat card with the title on the left and the value in a tinted square badge
// (Teams, Buy Tickets).
export default function BadgeStatCard({ label, value, caption, tint }: BadgeStat) {
  return (
    // On phones the badge goes under the title, in the order of the other pages' cards.
    <div className={cn("h-full min-w-0 rounded-[8px] p-6 flex flex-col gap-4 max-sm:gap-2 isolate bg-surface-07", PHONE_CARD_PADDING)}>
      <div className="flex items-start justify-between gap-4 max-sm:flex-col max-sm:gap-2">
        <h3 className="min-w-0 break-words font-display font-black text-[22px] max-sm:text-lg 2xl:text-[28px] uppercase text-white leading-tight">{label}</h3>
        <span
          className="size-16 max-sm:h-10 max-sm:w-auto max-sm:min-w-10 max-sm:px-2.5 shrink-0 rounded-[8px] flex items-center justify-center font-display font-black text-[28px] max-sm:text-2xl text-white leading-none"
          style={{ background: tint }}
        >
          {value}
        </span>
      </div>
      <span className="mt-auto text-xs text-white/80">{caption}</span>
    </div>
  );
}

// Shared badge tints (brand colours at low opacity).
export const STAT_TINTS = {
  blue: "rgba(99,139,254,0.5)",
  green: "rgba(101,193,98,0.4)",
  purple: "rgba(157,98,193,0.4)",
  brown: "rgba(193,127,82,0.45)",
} as const;
