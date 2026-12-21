import Image from "next/image";
import { cn } from "@/utils/cn";

export interface FanGameCardSide {
  name: string;
  logoUrl?: string | null;
  // "(H)" / "(A)" beside the logo; left out for a neutral game.
  tag?: "H" | "A" | null;
}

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

function Logo({ name, logoUrl }: Pick<FanGameCardSide, "name" | "logoUrl">) {
  return (
    // Figma: a 48px glass ring (15% white, 1.5px 50% white border) with the crest inside it.
    <div className="relative size-12 shrink-0 rounded-full overflow-hidden bg-white/15 border-[1.5px] border-white/50">
      {logoUrl ? (
        // Team crests come from external hosts that aren't set up for the image optimizer.
        <Image
          src={logoUrl}
          alt={name}
          width={34}
          height={34}
          unoptimized
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-[34px] object-contain"
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white uppercase">
          {name.slice(0, 2)}
        </span>
      )}
    </div>
  );
}

function Side({ side, align }: { side: FanGameCardSide; align: "left" | "right" }) {
  return (
    <div className={cn("relative w-[108px] shrink-0 flex flex-col items-center gap-3", align === "left" && "-mr-0.5")}>
      <Logo name={side.name} logoUrl={side.logoUrl} />
      {/* Figma draws a one-line name in a 19px box and a wrapped one in 16px lines, so the box is at least 19px
          with the text centred in it. 80px, not Figma's 106px box: the browser's Inter sets "Landmark Eagles" on
          one line at 106px, which runs past a 300px card's edge, while 80px wraps it onto two lines as Figma does. */}
      <div className="min-h-[19px] flex items-center">
        <p title={side.name} className="w-[80px] text-xs font-bold leading-4 text-center text-white line-clamp-2 break-words">
          {side.name}
        </p>
      </div>
      {side.tag && (
        // The tag sits beside the crest, toward the middle of the card.
        <span
          className={cn(
            "absolute top-[23px] -translate-x-1/2 text-xs font-bold leading-[19px] text-white whitespace-nowrap",
            align === "left" ? "left-[98.5px]" : "left-[9.5px]"
          )}
        >
          {`(${side.tag})`}
        </span>
      )}
    </div>
  );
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
        // takes no room, so the padding is 16px less the border: 14px. The card is 188px tall at 300px wide.
        "w-full overflow-hidden rounded-[12px] border-2 border-white bg-white/[0.06] p-[14px] flex flex-col gap-4 isolate",
        className
      )}
    >
      {/* Figma lays the three columns out on a fixed 322px row centred in the card, so the crests sit at the
          same spots at any card width (the row runs past a narrow card's padding, clipped by the card). */}
      <div className="flex justify-center">
        <div className="w-[322px] shrink-0 flex items-start justify-between">
          <Side side={left} align="left" />
          <div className="w-[110px] shrink-0 -mr-0.5 flex flex-col items-center gap-2">
            <Image src={sportIcon} alt="" width={24} height={24} className="size-6" />
            <span className="h-6 px-2 rounded-[70px] bg-[#0e11374d] flex items-center text-xs font-medium leading-[normal] text-white whitespace-nowrap uppercase">
              {dateLabel}
            </span>
            <span className="text-base font-bold leading-6 text-center text-white whitespace-nowrap">{timeLabel}</span>
          </div>
          <Side side={right} align="right" />
        </div>
      </div>
      <Image src="/icons/game-card-divider.svg" alt="" width={268} height={2} className="w-full h-0.5 -my-px" />
      {/* The venue's 251px text stays full width and overflows evenly, as in Figma. Figma's 130% line height is
          drawn as whole 16px lines (two lines make a 32px box), so 16px it is. */}
      {venue && (
        <div className="flex items-center justify-center gap-1">
          <Image src="/icons/icon-map-pin.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" />
          <p className="w-[251px] shrink-0 text-xs leading-4 text-white">{venue}</p>
        </div>
      )}
    </div>
  );
}
