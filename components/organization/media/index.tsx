"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/components/common/button";
import EmptyState from "@/components/common/empty-state";
import FilterDropdown from "@/components/common/filter-dropdown";
import Loader from "@/components/common/loader";
import PageHeading from "@/components/common/page-heading";
import Tabs from "@/components/common/tabs";
import EventSelect from "@/components/organization/event-select";
import GameCard from "@/components/organization/media/game-card";
import GameChat from "@/components/organization/media/game-chat";
import GameDetails from "@/components/organization/media/game-details";
import GameThread from "@/components/organization/media/game-thread";
import { useOrgGames, type GamesView } from "@/components/organization/media/use-org-games";

// Games listed at a time; "Load more" reads the next page.
const GAMES_PAGE = 15;

const VIEW_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Live & upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
] as const;

const CONTENT_TABS = ["Game thread", "Game details", "Chat"] as const;
type ContentTab = (typeof CONTENT_TABS)[number];

// Media (Figma 11.1–11.5): pick a game on the left, see its thread, details or fans' chat on the right, in one card.
// - School: its own games (GET /schedules, with results and opponent logos).
// - Tournament: an event is picked beside the title (the newest first), then its games (GET /exposure/schedules?eventId=).
// Either way, a game's thread, recap and insights come from the game-detail endpoints by its schedule id.
export default function MediaPage() {
  // Each view reads its own games (a school's upcoming ones from today on), not a filter of the newest page.
  const [view, setView] = useState<GamesView>("all");
  const { games: listed, loading, isTournament, event, setEvent, noEvents, hasMore, loadingMore, loadMore } = useOrgGames({
    pageSize: GAMES_PAGE,
    view,
  });
  const [selectedId, setSelectedId] = useState("");
  const [tab, setTab] = useState<ContentTab>("Game thread");

  // Never the sample games: an empty list (with the loader) until this organisation's games are read. Live &
  // upcoming puts the games on now first.
  const games = useMemo(() => {
    const all = listed ?? [];
    const shown = all.filter((g) => (view === "past" ? g.status === "final" : view === "upcoming" ? g.status !== "final" : true));
    return view === "upcoming" ? [...shown.filter((g) => g.status === "live"), ...shown.filter((g) => g.status !== "live")] : shown;
  }, [listed, view]);
  const selected = games.find((g) => g.id === selectedId) ?? games[0];

  // A page holds every kind of game, so a view with fewer than a page keeps reading the next page until it has a
  // page or the games run out (behind the loader while it has none); "Load more" then comes only under a full page.
  const filling = !loading && games.length < GAMES_PAGE && hasMore;
  const searching = filling && games.length === 0;
  useEffect(() => {
    if (filling && !loadingMore) loadMore();
  }, [filling, loadingMore, loadMore]);

  const noEvent = isTournament && noEvents;

  return (
    <div className="flex flex-col gap-10">
      {/* Figma's 94px heading row, the title block centred in it. */}
      <PageHeading
        title="Media"
        description="View media, highlights and game content for your games."
        className="lg:min-h-[94px]"
        descriptionClassName="max-w-none"
        actions={
          isTournament && (
            <EventSelect
              value={event?.id ?? ""}
              onChange={(id, name) => setEvent(id ? { id, name } : null)}
              allowAll={false}
              selectedName={event?.name}
            />
          )
        }
      />

      {/* Figma "Messages card": the games beside the open game, filling the screen under the heading (602px at 900).
          Below xl the games sit above the game. */}
      <div className="flex flex-col xl:flex-row xl:h-[calc(100vh-298px)] xl:min-h-[520px] rounded-[8px] overflow-hidden bg-[#ffffff0f] isolate">
        <section
          aria-label="Games"
          className="w-full xl:w-[400px] shrink-0 min-h-0 flex flex-col border-b xl:border-b-0 xl:border-r border-[#ffffff14]"
        >
          {/* Figma "Inbox header": 24px in, 16px over the list. */}
          <div className="shrink-0 flex items-center justify-between gap-4 px-6 pt-6 pb-4">
            <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">Games</h3>
            <FilterDropdown
              variant="glass"
              size="sm"
              label="All"
              options={VIEW_OPTIONS}
              value={view}
              onChange={(v) => {
                setView(v as GamesView);
                setSelectedId("");
              }}
              clearable={false}
              align="right"
            />
          </div>
          {/* Figma "Game list": cards 16px in, 8px apart; the 4px scrollbar runs along the list's right edge. */}
          <div className="edge-scrollbar flex-1 min-h-0 max-h-[480px] xl:max-h-none overflow-y-auto pl-4 pr-3 pb-4 flex flex-col gap-2">
            {loading || searching ? (
              <Loader className="m-6 self-center" />
            ) : games.length === 0 ? (
              <p className="py-10 px-4 text-center text-sm leading-5 text-[#ffffff80]">
                {noEvent ? "Pick an event to see its games." : "No games here yet."}
              </p>
            ) : (
              games.map((g) => (
                <GameCard key={g.id} game={g} selected={g.id === selected?.id} onSelect={() => setSelectedId(g.id)} />
              ))
            )}
            {filling && !searching && <Loader className="m-2 self-center" />}
            {!loading && !filling && games.length > 0 && hasMore && (
              <Button
                variant="glass"
                size="compact"
                label={loadingMore ? "Loading…" : "Load more"}
                onClick={loadMore}
                disabled={loadingMore}
                className="self-center mt-2 px-4"
              />
            )}
          </div>
        </section>

        <section aria-label="Game" className="flex-1 min-w-0 min-h-0 flex flex-col">
          <div className="shrink-0 px-6 pt-6 pb-4">
            <Tabs tabs={CONTENT_TABS} active={tab} onChange={setTab} size="panel" />
          </div>
          {!selected ? (
            <div className="flex-1 min-h-[320px] flex items-center justify-center px-6 pb-6">
              {loading || searching ? (
                <Loader />
              ) : (
                <EmptyState
                  size="sm"
                  icon="/icons/icon-video-24.svg"
                  iconSize={24}
                  title={noEvent ? "No event picked" : "No game picked"}
                  description={noEvent ? "Pick an event to see its games." : "Pick a game to see its thread, details and chat."}
                />
              )}
            </div>
          ) : tab === "Chat" ? (
            <div className="flex-1 min-h-[420px] xl:min-h-0 flex flex-col px-6 pb-6">
              <GameChat game={selected} />
            </div>
          ) : (
            // Figma: 672px of content at 720 (24px in, the 8px scrollbar gutter in the right 24).
            <div className="panel-scrollbar flex-1 min-h-0 overflow-y-auto pl-6 pr-4 pb-6 flex flex-col">
              {tab === "Game thread" ? <GameThread game={selected} /> : <GameDetails game={selected} />}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
