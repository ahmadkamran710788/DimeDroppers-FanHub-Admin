import Image from "next/image";
import GameMatchup, { type GameMatchupSide } from "@/components/common/game-matchup";
import { cn } from "@/utils/cn";

export type FanGameCardSide = GameMatchupSide;

interface FanGameCardProps {
  // Left: the organisation's team. Right: the opponent.
  left: FanGameCardSide;
  right: FanGameCardSide;
  // Already formatted, e.g. "JAN 11" and "8:00 PM".
  dateLabel: string;
  timeLabel: string;
  // Venue line under the divider, e.g. "Twin Lakes Academy Middle School (Court 1)".
  venue?: string | null;
  // 24px sport icon over the date chip.
  sportIcon?: string;
  className?: string;
}

// Figma "Pre-Game" game card, the same card fans see in the Fan Hub app: both crests with (H)/(A), the sport
// icon, a date chip and the start time, then a fading divider and the venue. Used by the Schedule's Next Game
// card and the Edit / Duplicate game preview.
export default function FanGameCard({
  left,
  right,
  dateLabel,
  timeLabel,
  venue,
  sportIcon = "/icons/icon-baseball.svg",
  className,
}: FanGameCardProps) {
  return (
    <div
      className={cn(
        // No backdrop blur (see no-backdrop-blur-on-cards): `isolate` keeps the stacking context. Figma's 2px stroke
        // takes no room, so the padding is 16px less the border: 14px. The card is 194px tall at 300px wide.
        "w-full overflow-hidden rounded-[12px] border-2 border-white bg-white/[0.06] p-[14px] flex flex-col gap-4 isolate",
        className
      )}
    >
      <GameMatchup left={left} right={right} dateLabel={dateLabel} timeLabel={timeLabel} sportIcon={sportIcon} />
      <Image src="/icons/game-card-divider.svg" alt="" width={268} height={2} className="w-full h-0.5 -my-px" />
      {/* The venue's 251px text stays full width and overflows evenly, as in Figma, on 19px lines ("Captions"). */}
      {venue && (
        <div className="flex items-center justify-center gap-1">
          <Image src="/icons/icon-map-pin.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" />
          <p className="w-[251px] shrink-0 text-xs leading-[19px] text-white">{venue}</p>
        </div>
      )}
    </div>
  );
}
