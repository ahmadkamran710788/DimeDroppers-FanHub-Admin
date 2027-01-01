"use client";

import MediaGameCard, { CardNote } from "@/components/organization/teams/team-details/media-tab/game-card";
import { useGameMedia } from "@/components/organization/teams/team-details/media-tab/use-game-media";
import { routes } from "@/utils/routes";
import type { GameInsightsDetail, InsightBullet } from "@/utils/types/game-detail";
import type { ScheduleItem } from "@/utils/types/schedule";

// The top point of a list: the rule-based line, else the AI item's text.
const topPoint = (lines: string[] | undefined, items: InsightBullet[] | undefined) => lines?.[0] || items?.[0]?.text || null;

function Point({ heading, text }: { heading: string; text: string }) {
  return (
    <>
      <h4 className="text-base font-semibold leading-6">{heading}</h4>
      {/* Figma writes the bullet and two spaces into the line. */}
      <p className="text-base leading-6 text-[#ffffffcc] whitespace-pre-wrap wrap-break-word">{`•  ${text}`}</p>
    </>
  );
}

// Figma "Insights · vs Sparks": this team's top strength and top area for improvement in the game (the whole game's
// scope), from GET /game-detail/games/{id}/insights. The team is the game's home side unless it played away.
export default function InsightCard({ game }: { game: ScheduleItem }) {
  const { data, loading } = useGameMedia<GameInsightsDetail>(routes.api.gameDetailInsights(game.id));
  const side = game.homeAway === "away" ? "AWAY" : "HOME";
  const scope = data?.insights?.teams.find((t) => t.teamSide === side)?.scopes.all;
  const strength = topPoint(scope?.strengths, scope?.strengthItems);
  const area = topPoint(scope?.areasForImprovement, scope?.areasForImprovementItems);
  return (
    <MediaGameCard game={game} sides={data} loading={loading}>
      {strength || area ? (
        <>
          {strength && <Point heading="Strengths" text={strength} />}
          {area && <Point heading="Areas for improvement" text={area} />}
        </>
      ) : (
        <CardNote>This game&apos;s insights aren&apos;t ready yet.</CardNote>
      )}
    </MediaGameCard>
  );
}
