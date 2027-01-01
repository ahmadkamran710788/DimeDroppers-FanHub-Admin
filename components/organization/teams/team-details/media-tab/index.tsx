"use client";

import { useMemo, useState } from "react";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import SegmentedControl from "@/components/common/segmented-control";
import MediaEmpty from "@/components/organization/media/media-empty";
import { gameStart } from "@/components/organization/schedule/game-date";
import { isPlayed } from "@/components/organization/teams/team-details/media-tab/game-result";
import InsightCard from "@/components/organization/teams/team-details/media-tab/insight-card";
import RecapCard from "@/components/organization/teams/team-details/media-tab/recap-card";
import ShopItems from "@/components/organization/teams/team-details/media-tab/shop-items";
import type { ScheduleItem } from "@/utils/types/schedule";

const SECTIONS = ["Recap", "Insights", "Videos", "Images", "Shop Items"] as const;
type Section = (typeof SECTIONS)[number];

// Cards shown at first, and added by each "Show more": every card asks for its own game's recap or insights.
const PAGE = 4;

const startOf = (g: ScheduleItem) => new Date(gameStart(g)).getTime();

// Recap / Insights: a card per played game, latest first, two to a row 24px apart (one on narrow screens), each row
// as tall as its tallest card.
function GameCards({ section, games, loading }: { section: "Recap" | "Insights"; games: ScheduleItem[]; loading: boolean }) {
  const [shown, setShown] = useState(PAGE);
  if (loading) return <Loader />;
  if (games.length === 0) {
    return (
      <MediaEmpty
        title={section === "Recap" ? "No recaps yet" : "No insights yet"}
        description={`${section === "Recap" ? "Game recaps" : "Insights"} show here once this team's games are played and scored.`}
      />
    );
  }
  const Card = section === "Recap" ? RecapCard : InsightCard;
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {games.slice(0, shown).map((g) => (
          <Card key={g.id} game={g} />
        ))}
      </div>
      {shown < games.length && <Button variant="glass" label="Show more" className="self-center" onClick={() => setShown((n) => n + PAGE)} />}
    </div>
  );
}

interface MediaTabProps {
  teamId: string;
  games: ScheduleItem[];
  loading: boolean;
}

// Media tab (Figma 3.7a–e): Figma's "Segment item"s 8px apart (no track), then the section 24px under them. Recap and
// Insights come from each played game's game-detail endpoints and Shop Items from the team's Team Shop; there is no
// API for a team's videos or images yet, so those show their empty state.
export default function MediaTab({ teamId, games, loading }: MediaTabProps) {
  const [section, setSection] = useState<Section>("Recap");
  const played = useMemo(() => games.filter(isPlayed).sort((a, b) => startOf(b) - startOf(a)), [games]);

  return (
    <>
      <SegmentedControl variant="pills" options={SECTIONS} active={section} onChange={setSection} ariaLabel="Media" />
      {section === "Recap" || section === "Insights" ? (
        <GameCards key={section} section={section} games={played} loading={loading} />
      ) : section === "Shop Items" ? (
        <ShopItems teamId={teamId} />
      ) : section === "Videos" ? (
        <MediaEmpty title="No videos yet" description="Highlights and full game videos show here once this team's games are filmed." />
      ) : (
        <MediaEmpty title="No images yet" description="Photos from this team's games show here once they're uploaded." />
      )}
    </>
  );
}
