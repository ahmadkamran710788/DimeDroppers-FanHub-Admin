import Image from "next/image";
import Loader from "@/components/common/loader";
import { formatTime, gameStart } from "@/components/organization/schedule/game-date";
import { cn } from "@/utils/cn";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";
import type { ScheduleItem } from "@/utils/types/schedule";

interface Side {
  name: string;
  logo: string;
}

interface NextGameCardProps {
  game: ScheduleItem | null;
  loading: boolean;
  // The school's side: its short name ("TLAM") and logo.
  school: Side;
  // The sport's 24px white icon.
  sportIcon: string;
}

// A 48px glass crest (15% white, 12px blur, 1.5px white 50% ring), the logo 32.9x34.6, 2.3px below the middle.
function Crest({ logo }: { logo: string }) {
  return (
    <span className="relative size-12 shrink-0 overflow-hidden rounded-full border-[1.5px] border-[#ffffff80] bg-[#ffffff26] backdrop-blur-[12px]">
      <Image
        src={logo}
        alt=""
        width={33}
        height={35}
        unoptimized={logo.startsWith("http")}
        className="absolute left-[calc(50%-0.05px)] top-[calc(50%+2.3px)] -translate-1/2 w-[32.909px] h-[34.595px] max-w-none object-contain"
      />
    </span>
  );
}

// One side: the crest over the name (Bold 12), with "(H)" / "(A)" beside the crest on the inner edge.
function Team({ side, tag, inner }: { side: Side; tag: "(H)" | "(A)"; inner: "right" | "left" }) {
  return (
    <div className={cn("relative w-[108px] shrink-0 flex flex-col items-center gap-3", inner === "right" && "-mr-0.5")}>
      <Crest logo={side.logo} />
      {/* Figma's name box is 106 wide, but the column runs 27px past the card: 82px keeps a long name inside the
          card's clip, wrapping it like "Landmark / Eagles". */}
      <p title={side.name} className="w-[82px] text-xs font-bold leading-4 text-center text-white line-clamp-2 break-words">
        {side.name}
      </p>
      <span
        className={cn(
          "absolute top-[23px] -translate-x-1/2 text-xs font-bold leading-[19px] text-white whitespace-nowrap",
          inner === "right" ? "left-[98.5px]" : "left-[9.5px]"
        )}
      >
        {tag}
      </span>
    </div>
  );
}

// "JUNE 30".
const dayLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" }).toUpperCase();

// Figma 3.4 "Next Game": the home side, the sport, date pill and kick-off between them, the away side, and the
// venue under a fading line, in a 2px white-ringed glass card.
export default function NextGameCard({ game, loading, school, sportIcon }: NextGameCardProps) {
  let body;
  if (loading) {
    body = (
      <div className="py-10 flex justify-center">
        <Loader />
      </div>
    );
  } else if (!game) {
    body = <p className="py-10 text-center text-sm leading-6 text-white/60">No upcoming games scheduled.</p>;
  } else {
    const start = gameStart(game);
    const opponent: Side = { name: game.opponent || "TBD", logo: game.opponentLogoUrl || FALLBACK_CREST };
    const away = game.homeAway === "away";
    const [home, visitor] = away ? [opponent, school] : [school, opponent];
    body = (
      <div className="w-full overflow-hidden rounded-[12px] border-2 border-white bg-[#ffffff0f] backdrop-blur-[4px] p-[14px] flex flex-col gap-4">
        {/* Figma draws the 2px ring inside its 16px padding, hence 14px here. Its row is 322 wide in the 268 card:
            it runs 27px past both sides, under the card's clip, with the sides at its edges. On a wider card the
            row keeps that overhang and the sides stay at the edges, the middle column centred between them. */}
        <div className="-mx-[27px] flex items-start justify-between">
            <Team side={home} tag="(H)" inner="right" />
            <div className="w-[110px] shrink-0 -mr-0.5 flex flex-col items-center gap-2 text-white">
              <Image src={sportIcon} alt="" width={24} height={24} className="shrink-0" />
              <span className="h-6 px-2 rounded-[70px] bg-[#0e11374d] backdrop-blur-[52px] flex items-center text-xs font-medium leading-[normal] whitespace-nowrap">
                {dayLabel(start)}
              </span>
              <span className="text-base font-bold leading-6 text-center whitespace-nowrap">
                {formatTime(start, game.isAllDay).time}
              </span>
            </div>
            <Team side={visitor} tag="(A)" inner="left" />
        </div>

        {/* Figma's 0-high "Vector 4": a 2px line fading out from the middle. */}
        <div className="relative h-0 w-full">
          <Image src="/icons/next-game-separator.svg" alt="" width={268} height={2} className="absolute inset-x-0 -top-px w-full h-[2px]" />
        </div>

        {/* Figma: the pin 2.5px left of the content edge, the text 4px after it running 2.5px past the right edge
            (251 in the 268 card), so on a wider card it takes the whole width. Its frame is 32 high, the text centred. */}
        <div className="-mx-[2.5px] min-h-8 flex items-center gap-1">
          <Image src="/icons/icon-map-pin-18.svg" alt="" width={18} height={18} className="shrink-0" />
          <p className="flex-1 min-w-0 text-xs leading-[1.3] text-white break-words">{game.location || "—"}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="w-full rounded-[8px] p-6 flex flex-col gap-4 overflow-hidden bg-[#ffffff14] backdrop-blur-[24px]">
      <h3 className="font-display font-extrabold text-[28px] leading-[34px] uppercase text-white">Next Game</h3>
      {body}
    </section>
  );
}
