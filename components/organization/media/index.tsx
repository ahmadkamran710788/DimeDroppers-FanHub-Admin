"use client";

import EventSelect from "@/components/organization/event-select";
import GameChat from "@/components/organization/media/game-chat";
import GameDetails from "@/components/organization/media/game-details";
import GamesBrowser, { type ListTab } from "@/components/organization/media/games-browser";
import GameThread from "@/components/organization/media/game-thread";
import { useOrgGames, type GamesView } from "@/components/organization/media/use-org-games";
import { useState } from "react";

// Games listed at a time; "Load more" reads the next page.
const GAMES_PAGE = 15;

const LIST_VIEW: Record<ListTab, GamesView> = {
  "All Games": "all",
  "Live & Upcoming": "upcoming",
  "Past Games": "past",
};

const CONTENT_TABS = ["Game Thread", "Game Details", "Chat"] as const;

// Media: pick a game on the left, see its score, play-by-play thread and recap on the right.
// - School: its own games (GET /schedules, with results and opponent logos).
// - Tournament: an event is picked at the top (the newest first), then its games (GET
//   /exposure/schedules?eventId=).
// Either way, a game's thread, recap and insights come from the game-detail endpoints by its schedule id.
export default function MediaPage() {
  // Each list tab reads its own games (a school's upcoming ones from today on), not a filter of the newest page.
  const [listTab, setListTab] = useState<ListTab>("All Games");
  const view = LIST_VIEW[listTab];
  const { games, loading, isTournament, event, setEvent, noEvents, hasMore, loadingMore, loadMore } = useOrgGames({
    pageSize: GAMES_PAGE,
    view,
  });

  return (
    <GamesBrowser
      title="Media"
      description="View media, highlights and game content for your games."
      tabs={CONTENT_TABS}
      listTab={listTab}
      onListTabChange={setListTab}
      // Never the sample games: an empty list (with the loader) until this organisation's games are read.
      games={games ?? []}
      loading={loading}
      loadMore={{ hasMore, loading: loadingMore, onLoad: loadMore, pageSize: GAMES_PAGE }}
      emptyText={isTournament && noEvents ? "Pick an event to see its games." : undefined}
      headerAction={
        isTournament && (
          <EventSelect
            value={event?.id ?? ""}
            onChange={(id, name) => setEvent(id ? { id, name } : null)}
            allowAll={false}
            selectedName={event?.name}
          />
        )
      }
      renderContent={(tab, game) =>
        tab === "Game Thread" ? (
          <GameThread game={game} />
        ) : tab === "Game Details" ? (
          <GameDetails game={game} />
        ) : (
          <GameChat game={game} />
        )
      }
    />
  );
}
