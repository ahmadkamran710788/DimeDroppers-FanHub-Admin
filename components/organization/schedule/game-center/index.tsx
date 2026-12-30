"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import Loader from "@/components/common/loader";
import { SAMPLE_GAME, type GameTeam } from "@/components/organization/schedule/game-center/data";
import HighlightsSection from "@/components/organization/schedule/game-center/highlights";
import RecapSection from "@/components/organization/schedule/game-center/recap";
import ShopSection from "@/components/organization/schedule/game-center/shop";
import { useGameRecap } from "@/components/organization/schedule/game-center/use-game-recap";
import { routes } from "@/utils/routes";

// Which part of the game the screen shows; picked from the schedule row's details panel.
export type GameCenterSection = "Recap" | "Highlights" | "Shop";

// Clip playback and product pages don't exist yet.
const comingSoon = () => toast("Coming soon.");

function TeamBadge({ team, reverse = false }: { team: GameTeam; reverse?: boolean }) {
  return (
    <div className={`flex items-center gap-4 lg:gap-6 ${reverse ? "flex-row-reverse sm:flex-row" : ""}`}>
      {team.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={team.logo} alt="" className="size-16 lg:size-24 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="size-16 lg:size-24 shrink-0 rounded-full bg-white/20" />
      )}
      <span className="max-w-[200px] font-display font-extrabold text-lg lg:text-2xl uppercase leading-tight text-white">
        {team.name}
      </span>
    </div>
  );
}

interface GameCenterPageProps {
  gameId: string;
  section: GameCenterSection;
}

// Per-game screen opened from the schedule row's details panel: sponsor bar, score hero and one section.
// Recap loads the game (teams, score, story, leaders) from the API; Highlights, Shop and the sponsor
// bar are still sample data.
export default function GameCenterPage({ gameId, section }: GameCenterPageProps) {
  const isRecap = section === "Recap";
  const { recap: loaded, loading } = useGameRecap(gameId, isRecap);
  const game = isRecap && loaded ? { ...SAMPLE_GAME, ...loaded } : SAMPLE_GAME;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={routes.ui.schedule}
        className="self-start flex items-center gap-3 text-base leading-6 font-medium text-white hover:opacity-80 transition-opacity"
      >
        <ArrowLeft className="size-6" strokeWidth={1.5} />
        Back to Schedule
      </Link>

      <div className="rounded-[8px] overflow-hidden border border-white/10 bg-[#0B1424]">
        {/* Score hero — the Shop section goes straight to its catalogue */}
        {isRecap && loading ? (
          // The first recap of a game can take a few seconds to write.
          <Loader className="mx-auto my-24" />
        ) : isRecap && !loaded ? (
          <p className="py-24 text-center text-sm text-white/60">This game&apos;s recap isn&apos;t available.</p>
        ) : null}

        {section !== "Shop" && !(isRecap && !loaded) && (
          <div className="relative px-4 sm:px-6 py-8 lg:py-10 flex flex-col items-center gap-6 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/highlights/hero-bg.jpg"
              alt=""
              aria-hidden
              className="absolute inset-0 size-full object-cover opacity-70"
            />
            <div className="relative flex items-center gap-3 text-sm font-semibold text-white whitespace-nowrap">
              Presented by
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={game.sponsor.presentedLogo} alt={game.sponsor.name} className="h-8 sm:h-10 lg:h-12 w-auto" />
            </div>
            <div className="relative w-full flex flex-col md:flex-row lg:max-xl:flex-col items-center justify-center gap-6 lg:gap-16 lg:max-xl:gap-6">
              <TeamBadge team={game.home} />
              <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 font-display font-extrabold text-white">
                <span className="text-5xl lg:text-7xl leading-none">{game.home.score}</span>
                <span className="h-12 w-px bg-white/20" />
                <span className="px-4 sm:px-5 py-2 rounded-[8px] bg-[#0B1424]/80 border border-white/10 font-sans text-base font-semibold uppercase">
                  {game.status}
                </span>
                <span className="h-12 w-px bg-white/20" />
                <span className="text-5xl lg:text-7xl leading-none">{game.away.score}</span>
              </div>
              <TeamBadge team={game.away} reverse />
            </div>
          </div>
        )}

        {isRecap ? (
          loaded && <RecapSection recap={game.recap} home={game.home} away={game.away} onShare={share} />
        ) : section === "Shop" ? (
          <ShopSection
            products={game.shop}
            sponsorName={game.sponsor.name}
            sponsorLogo={game.sponsor.presentedLogo}
            onSelectProduct={comingSoon}
            onSeeAll={comingSoon}
          />
        ) : (
          <HighlightsSection highlights={game.highlights} onPlay={comingSoon} onSeeAll={comingSoon} />
        )}
      </div>
    </div>
  );
}
