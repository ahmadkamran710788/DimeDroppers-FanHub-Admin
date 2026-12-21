"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import Loader from "@/components/common/loader";
import SegmentedControl from "@/components/common/segmented-control";
import { useGameDetail } from "@/components/organization/media/use-game-detail";
import { routes } from "@/utils/routes";
import type { GameRecapDetail } from "@/utils/types/game-detail";
import type { MediaGame } from "@/components/organization/media/data";
import { fullDate } from "@/components/organization/media/format";
import GameInsights from "@/components/organization/media/game-insights";
import MediaEmpty from "@/components/organization/media/media-empty";
import AddToStore from "@/components/organization/team-shop/add-to-store";
import { SAMPLE_GAME } from "@/components/organization/schedule/game-center/data";
import HighlightsSection from "@/components/organization/schedule/game-center/highlights";
import ShopSection from "@/components/organization/schedule/game-center/shop";

const SECTIONS = ["Recap", "Insights", "Videos", "Shop items"] as const;
type Section = (typeof SECTIONS)[number];

// Clip playback and product pages aren't built yet.
const comingSoon = () => toast("Coming soon.");

// Starting price for a highlight clip in a team shop; the admin can change it in the popup.
const VIDEO_PRICE = { price: 1.99, dimes: 300 };
// Sizes a game merch item is sold in until the shop API defines them.
const DEFAULT_SIZES = ["S", "M", "L", "XL"];

// Figma 11.4 "Recap not available": 14/20 on a 522px line.
const RECAP_EMPTY = {
  title: "Recap not available",
  description:
    "This game has no play-by-play, stats or box score recorded yet. Once an official scorekeeper records the game, the full recap will appear here.",
  descriptionClassName: "text-sm leading-5 w-[522px]",
};

function RecapArticle({ recap }: { recap: { headline: string; paragraphs: string[] } }) {
  return (
    <article className="flex flex-col gap-4 text-white">
      <h3 className="text-base font-semibold leading-6">{recap.headline}</h3>
      {recap.paragraphs.map((p) => (
        <p key={p.slice(0, 32)} className="text-sm leading-5 text-[#ffffffb3]">
          {p}
        </p>
      ))}
    </article>
  );
}

// A game's recap from GET /game-detail/games/{id}/recap. The first call can take a few seconds while the recap is
// written; `recap` is null until the game has official scoring.
function ApiRecap({ gameId }: { gameId: string }) {
  const { data, error, loading } = useGameDetail<GameRecapDetail>(routes.api.gameDetailRecap(gameId));
  if (loading) return <Loader className="m-10 self-center" />;
  // A game with nothing recorded comes back as a "Recap Not Available" recap; Figma shows it as the empty state.
  if (data?.recap && !/not available/i.test(data.recap.headline)) return <RecapArticle recap={data.recap} />;
  return <MediaEmpty {...RECAP_EMPTY} {...(error && { title: "Couldn’t load the recap", description: error })} />;
}

// "Game details" tab: recap, insights, highlight videos and game merch — videos and merch can be added to a team shop.
export default function GameDetails({ game }: { game: MediaGame }) {
  const [section, setSection] = useState<Section>("Recap");
  const gameLabel = `${game.home.shortName} vs ${game.away.shortName} · ${fullDate(game.start)}`;

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Figma "Thread phase": the four segment items, 8px apart. */}
      <SegmentedControl options={SECTIONS} active={section} onChange={setSection} ariaLabel="Game details" variant="pills" />

      {section === "Insights" ? (
        <GameInsights game={game} />
      ) : section === "Shop items" && game.shop?.length ? (
        <ShopSection
          products={game.shop}
          sponsorName={SAMPLE_GAME.sponsor.name}
          sponsorLogo={SAMPLE_GAME.sponsor.presentedLogo}
          onSelectProduct={comingSoon}
          onSeeAll={comingSoon}
          featuredOnly
          renderAction={(p) => (
            <AddToStore
              item={{
                sourceId: `${game.id}:${p.id}`,
                type: "Merch",
                name: p.name,
                image: p.image,
                price: p.price,
                dimes: p.dimes,
                sizes: DEFAULT_SIZES,
                game: gameLabel,
              }}
            />
          )}
          className="p-0"
        />
      ) : section === "Videos" && game.videos?.length ? (
        <HighlightsSection
          highlights={game.videos}
          onPlay={comingSoon}
          onSeeAll={comingSoon}
          renderAction={(h) => (
            <AddToStore
              item={{
                sourceId: `${game.id}:${h.id}`,
                type: "Video",
                name: h.title,
                image: h.thumbnail,
                ...VIDEO_PRICE,
                duration: h.duration,
                game: gameLabel,
              }}
            />
          )}
          className="p-0"
        />
      ) : section === "Recap" && game.fromApi ? (
        <ApiRecap key={game.id} gameId={game.id} />
      ) : section === "Recap" && game.recap ? (
        <RecapArticle recap={game.recap} />
      ) : section === "Recap" ? (
        <MediaEmpty {...RECAP_EMPTY} />
      ) : section === "Videos" ? (
        <MediaEmpty title="No videos yet" description="Highlight videos will appear here after the game." />
      ) : (
        <MediaEmpty title="No shop items yet" description="Shop items for this game will appear here once they are added." />
      )}
    </div>
  );
}
