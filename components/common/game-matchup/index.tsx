import Image from "next/image";
import TeamAvatar from "@/components/common/team-avatar";
import { cn } from "@/utils/cn";

export interface GameMatchupSide {
  name: string;
  // The full name on hover, when  is shortened (e.g. a school's initials).
  title?: string;
  logoUrl?: string | null;
  // "(H)" / "(A)" beside the logo; left out for a neutral game.
  tag?: "H" | "A" | null;
  // In the card: the logo fills its 48px circle under the ring (Figma's opponent badge) instead of sitting as a
  // crest inside it. For a team's own logo, not a stand-in crest.
  fill?: boolean;
}

interface GameMatchupProps {
  // Left: the organisation's team. Right: the opponent.
  left: GameMatchupSide;
  right: GameMatchupSide;
  // Already formatted, e.g. "JAN 11".
  dateLabel: string;
  // Under the chip: the start time ("8:00 PM"), or a played game's score.
  timeLabel: string;
  // 24px sport icon over the date chip.
  sportIcon?: string;
  // "card" (default): the Fan Hub game card's, both crests in the glass ring and two-line 80px names.
  // "list": Figma's Media "Game card · Upcoming": the opponent's logo bare in its 48px circle, one-line 106px names.
  variant?: "card" | "list";
  // The School Dashboard's newer card: names, (H)/(A) and the date at 14px, the crest 32.9x34.6 and 2.3px below the
  // middle. Off by default, so Media's and the Schedule's cards stay as they are.
  large?: boolean;
}

// Figma: a 48px glass ring (15% white, 1.5px 50% white border) with the crest inside it.
function RingLogo({ name, logoUrl, large }: Pick<GameMatchupSide, "name" | "logoUrl"> & { large: boolean }) {
  return (
    <div className="relative size-12 shrink-0 rounded-full overflow-hidden bg-white/15 border-[1.5px] border-white/50">
      {logoUrl ? (
        // Team crests come from external hosts that aren't set up for the image optimizer.
        <Image
          src={logoUrl}
          alt={name}
          width={34}
          height={34}
          unoptimized
          className={cn(
            "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 object-contain",
            large ? "w-[32.909px] h-[34.595px] mt-[2.3px]" : "size-[34px]"
          )}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white uppercase">
          {name.slice(0, 2)}
        </span>
      )}
    </div>
  );
}

// Figma's opponent badge in the card: the logo fills the 48px circle, the 1.5px 50% white ring drawn over it.
function FilledLogo({ name, logoUrl }: Pick<GameMatchupSide, "name" | "logoUrl">) {
  return (
    <div className="relative size-12 shrink-0 rounded-full overflow-hidden">
      <TeamAvatar name={name} logo={logoUrl} size={48} className="size-12" />
      <span aria-hidden className="absolute inset-0 rounded-full border-[1.5px] border-white/50" />
    </div>
  );
}

function Side({ side, align, list, large }: { side: GameMatchupSide; align: "left" | "right"; list: boolean; large: boolean }) {
  // These rows shrink with a card under 322px.
  const shrinks = large || list;
  return (
    <div className={cn("relative w-[108px] shrink-0 flex flex-col items-center gap-3", align === "left" && "-mr-0.5", shrinks && "@max-[322px]:w-[78px] @max-[322px]:mr-0 @max-[322px]:gap-1", !large && !list && "@max-[267px]:w-[66px] @max-[267px]:mr-0 @max-[267px]:gap-1")}>
      {list && align === "right" ? (
        // Figma "Opponent logo": the logo fills its 48px circle, no ring.
        <TeamAvatar name={side.name} logo={side.logoUrl} size={48} className="size-12" />
      ) : side.fill ? (
        <FilledLogo name={side.name} logoUrl={side.logoUrl} />
      ) : (
        <RingLogo name={side.name} logoUrl={side.logoUrl} large={large} />
      )}
      <div className="flex items-center">
        {/* Figma: the organisation's name (left) Bold, the opponent's (right) Medium. In the card, 80px, not Figma's
            106px box: the browser's Inter sets "Landmark Eagles" on one line at 106px, which runs past a 300px card's
            edge, while 80px wraps it onto two lines as Figma does. In the list, one 106px line. */}
        <p
          title={side.title ?? side.name}
          className={cn(
            "text-center text-white",
            large ? "text-sm leading-4" : "text-xs leading-4",
            list ? "w-[106px] truncate" : "w-[80px] line-clamp-2 break-words",
            list && "@max-[322px]:w-[78px] @max-[322px]:mt-1 @max-[322px]:whitespace-normal @max-[322px]:wrap-break-word @max-[322px]:hyphens-auto",
            large && "@max-[322px]:w-[78px] @max-[322px]:mt-1 @max-[322px]:text-xs max-md:whitespace-normal max-md:wrap-break-word max-md:hyphens-auto",
            !large && !list && "@max-[267px]:w-[66px] @max-[267px]:mt-1 @max-[267px]:line-clamp-none @max-[267px]:hyphens-auto",
            align === "left" ? "font-bold" : "font-medium"
          )}
        >
          {side.name}
        </p>
      </div>
      {side.tag && (
        // The tag sits beside the crest, toward the middle of the card.
        <span
          className={cn(
            "absolute top-[23px] -translate-x-1/2 font-bold text-white whitespace-nowrap",
            large ? "text-sm leading-4" : "text-xs leading-4",
            align === "left" ? (large ? "left-[98px]" : "left-[98.5px]") : large ? "left-[9px]" : "left-[9.5px]",
            shrinks && "@max-[322px]:static @max-[322px]:translate-x-0",
            !large && !list && "@max-[267px]:static @max-[267px]:translate-x-0"
          )}
        >
          {`(${side.tag})`}
        </span>
      )}
    </div>
  );
}

// The Fan Hub game card's matchup row: both crests with (H)/(A), the sport icon, a date chip and the start time.
// Figma lays the three columns out on a fixed 322px row centred in the card, so the crests sit at the same spots at
// any card width (the row runs past a narrow card's padding, clipped by the card).
// The `large` and `list` rows instead shrink with a card under 322px (phones): narrower sides, with (H)/(A) under the name. The
// plain card's does so only under 267px of room, less than Figma's narrowest card gives it (268px).
export default function GameMatchup({
  left,
  right,
  dateLabel,
  timeLabel,
  sportIcon = "/icons/icon-baseball.svg",
  variant = "card",
  large = false,
}: GameMatchupProps) {
  const list = variant === "list";
  const shrinks = large || list;
  return (
    <div className="flex justify-center @container">
      <div className={cn("w-[322px] shrink-0 flex items-start justify-between", shrinks && "@max-[322px]:w-full", !large && !list && "@max-[267px]:w-full")}>
        <Side side={left} align="left" list={list} large={large} />
        <div
          className={cn(
            "w-[110px] shrink-0 -mr-0.5 flex flex-col items-center gap-2",
            shrinks && "@max-[322px]:w-auto @max-[322px]:mr-0",
            !large && !list && "@max-[267px]:w-auto @max-[267px]:mr-0"
          )}
        >
          <Image src={sportIcon} alt="" width={24} height={24} className="size-6" />
          <span
            className={cn(
              "h-6 px-2 rounded-[70px] bg-[#0e11374d] flex items-center font-medium text-white whitespace-nowrap uppercase",
              large ? "text-sm leading-4" : "text-xs leading-4"
            )}
          >
            {dateLabel}
          </span>
          <span className={cn("text-base font-semibold leading-6 text-center text-white whitespace-nowrap", list && "@max-[322px]:text-sm @max-[322px]:leading-6")}>{timeLabel}</span>
        </div>
        <Side side={right} align="right" list={list} large={large} />
      </div>
    </div>
  );
}
