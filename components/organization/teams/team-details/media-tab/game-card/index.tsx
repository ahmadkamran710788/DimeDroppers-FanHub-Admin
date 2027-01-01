import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Loader from "@/components/common/loader";
import { dateOf } from "@/components/organization/teams/team-details/schedule-tab";
import { opponentLine, teamResult, type GameOutcome, type GameSides } from "@/components/organization/teams/team-details/media-tab/game-result";
import { cn } from "@/utils/cn";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";
import { routes } from "@/utils/routes";
import type { ScheduleItem } from "@/utils/types/schedule";

// Figma: a win green, a loss red; a tie keeps the line's colour.
const OUTCOME_COLOR: Record<GameOutcome, string> = { W: "text-[#05df72]", L: "text-[#f05c5c]", T: "" };

interface MediaGameCardProps {
  game: ScheduleItem;
  // The card's game-detail answer, whose scores stand in when the schedule has no result.
  sides?: GameSides | null;
  // While the card's recap or insights load, a spinner stands in for the body.
  loading?: boolean;
  children: ReactNode;
}

// Figma "Recap · vs Sparks" / "Insights · vs Sparks": a 4% white card with a 12% border, the opponent's logo in a 40px
// 12% circle, the underlined "vs Sparks" (opening the game) over "Mon, Dec 21, 2026 · W 52–48", then the card's own
// lines, 16px apart.
export default function MediaGameCard({ game, sides, loading = false, children }: MediaGameCardProps) {
  const result = teamResult(game, sides);
  const logo = game.opponentLogoUrl || FALLBACK_CREST;
  return (
    <article className="min-w-0 flex flex-col gap-4 p-6 rounded-[8px] border border-[#ffffff1f] bg-[#ffffff0a] text-white">
      <div className="min-w-0 flex items-center gap-4">
        <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-[#ffffff1f]">
          <Image
            src={logo}
            alt=""
            width={40}
            height={40}
            // Opponent logos come from external hosts that aren't configured for the image optimizer.
            unoptimized={logo.startsWith("http")}
            className="size-10 object-cover"
          />
        </span>
        <div className="min-w-0 flex flex-col gap-1">
          <Link
            href={routes.ui.gameRecap(game.id)}
            className="self-start max-w-full truncate text-base font-semibold leading-6 underline decoration-from-font [text-decoration-skip-ink:none] [text-underline-position:from-font] hover:opacity-80 transition-opacity"
          >
            {opponentLine(game)}
          </Link>
          <p className="text-sm leading-5 text-[#ffffffb3]">
            {dateOf(game)}
            {result && (
              <>
                {" · "}
                <span className={cn("whitespace-nowrap", result.outcome && OUTCOME_COLOR[result.outcome])}>{result.label}</span>
              </>
            )}
          </p>
        </div>
      </div>
      {loading ? <Loader size="sm" className="self-start py-1" /> : children}
    </article>
  );
}

// A card's line when the API has nothing for the game yet.
export function CardNote({ children }: { children: ReactNode }) {
  return <p className="text-base leading-6 text-[#ffffff99]">{children}</p>;
}
