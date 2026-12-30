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
    // No backdrop blur (see no-backdrop-blur-on-cards): `isolate` keeps the stacking context.
    <div className={cn("relative w-full isolate", className)}>
      {/* Figma's 2px stroke sits outside the card and takes no room: a ring 2px past each edge, fading from 50%
          white on the left to 15% on the right (measured from the design's render), cut out of a gradient fill
          with a mask so the card's 6% fill shows through the middle. Outside the clipped card, so the clip
          doesn't cut it off. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-0.5 rounded-[14px] p-0.5 bg-[linear-gradient(99deg,rgb(255_255_255/0.5)_2%,rgb(255_255_255/0.15)_91%)] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]"
      />
      {/* 16px padding: 190px tall at 300px wide with a two-line venue, as in Figma. */}
      <div className="overflow-hidden rounded-[12px] bg-white/[0.06] p-4 flex flex-col gap-4">
        <GameMatchup left={left} right={right} dateLabel={dateLabel} timeLabel={timeLabel} sportIcon={sportIcon} />
        <Image src="/icons/game-card-divider.svg" alt="" width={268} height={2} className="w-full h-0.5 -my-px" />
        {/* The venue's 251px text stays full width and overflows evenly, as in Figma, on 19px lines ("Captions").
            A phone's narrower card (under 267px of room) fits it instead. */}
        {venue && (
          <div className="@container">
            <div className="flex items-center justify-center gap-1">
              <Image src="/icons/icon-map-pin.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" />
              <p className="w-[251px] shrink-0 @max-[267px]:w-auto @max-[267px]:min-w-0 @max-[267px]:shrink text-xs leading-[19px] text-white">{venue}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
