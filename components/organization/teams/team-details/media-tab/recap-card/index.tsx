"use client";

import MediaGameCard, { CardNote } from "@/components/organization/teams/team-details/media-tab/game-card";
import { useGameMedia } from "@/components/organization/teams/team-details/media-tab/use-game-media";
import { routes } from "@/utils/routes";
import type { GameRecapDetail } from "@/utils/types/game-detail";
import type { ScheduleItem } from "@/utils/types/schedule";

// Figma "Recap · vs Sparks": the game's recap headline (Semi Bold 16/24) over its first paragraph (80% white 16/24),
// from GET /game-detail/games/{id}/recap.
export default function RecapCard({ game }: { game: ScheduleItem }) {
  const { data, loading } = useGameMedia<GameRecapDetail>(routes.api.gameDetailRecap(game.id));
  const recap = data?.recap;
  return (
    <MediaGameCard game={game} sides={data} loading={loading}>
      {recap ? (
        <>
          <h4 className="text-base font-semibold leading-6 wrap-break-word">{recap.headline}</h4>
          {recap.paragraphs[0] && <p className="text-base leading-6 text-[#ffffffcc] wrap-break-word">{recap.paragraphs[0]}</p>}
        </>
      ) : (
        <CardNote>This game&apos;s recap isn&apos;t ready yet.</CardNote>
      )}
    </MediaGameCard>
  );
}
