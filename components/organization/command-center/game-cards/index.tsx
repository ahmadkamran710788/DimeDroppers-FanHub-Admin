"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import EmptyState from "@/components/common/empty-state";
import FilterDropdown from "@/components/common/filter-dropdown";
import Loader from "@/components/common/loader";
import type { RowAction } from "@/components/common/row-actions-menu";
import ViewSwitcher, { type ListView } from "@/components/common/view-switcher";
import { DEMO_LIVE_GAME } from "@/components/organization/command-center/game-cards/demo-game";
import GameCard from "@/components/organization/command-center/game-cards/game-card";
import { liveGameRow, scheduleGameRow, type GameRowData } from "@/components/organization/command-center/game-rows";
import GamesTable from "@/components/organization/command-center/games-table";
import UpcomingCard from "@/components/organization/command-center/upcoming-card";
import { useUpcomingGames } from "@/components/organization/command-center/use-upcoming-games";
import { config } from "@/config";
import { useSetup } from "@/context/setup";
import { backendFetch } from "@/utils/api-call";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import type { LiveGame, LiveGamesPage } from "@/utils/types/command-center";

// How often the live scores and viewer counts are refetched.
const POLL_MS = 30_000;
const LIMIT = 20;

type GamesFilter = "live" | "upcoming";

const menuIcon = (name: string) => <Image src={`/icons/menu/${name}.svg`} alt="" width={18} height={18} className="size-[18px]" />;

async function fetchLiveGames(eventId: string): Promise<LiveGamesPage> {
  const query = new URLSearchParams({ limit: String(LIMIT), ...(eventId && { eventId }) });
  const res = await backendFetch(`${routes.api.commandCenterLiveGames}?${query}`);
  const body = res.ok ? ((await res.json().catch(() => null)) as { data?: LiveGamesPage[] } | null) : null;
  const page = body?.data?.[0];
  // Thrown so a failed poll keeps the last games on screen.
  if (!page) throw new Error("Couldn't load the live games.");
  return page;
}

interface GameCardsProps {
  // A tournament's FanHubSchoolEvent id ("" for all) keeps the live games to that event.
  eventId?: string;
  // A school also gets its Upcoming Games (from its schedule); a tournament has only the live ones.
  isSchool?: boolean;
}

// Figma "Games" on the School Dashboard (908:1854, 1138:8814, 1141:5684, 1549:30735): the Live / Upcoming Games
// dropdown and the cards / rows switcher, then the games as cards or as a table. Live games come from GET
// /command-center/live-games, polled with TanStack Query (paused while the tab is hidden; backendFetch, so a failed
// poll doesn't toast); each event has its own query, so a switch shows the loader, not the old event's games.
export default function GameCards({ eventId = "", isSchool = false }: GameCardsProps) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const [filter, setFilter] = useState<GamesFilter>("live");
  const [view, setView] = useState<ListView>("cards");

  const { data, isPending } = useQuery({
    queryKey: ["command-center", "live-games", eventId],
    queryFn: () => fetchLiveGames(eventId),
    refetchInterval: POLL_MS,
  });
  // TEMPORARY: the sample game leads the list in `next dev` only (see demo-game).
  // The school plays it at home, so it reads like a real game.
  const demo: LiveGame = {
    ...DEMO_LIVE_GAME,
    home: { id: null, name: savedSchool?.name ?? "Wildcats", logoUrl: savedSchool?.logoUrl ?? null },
  };
  const liveGames: LiveGame[] = [...(config.isDev ? [demo] : []), ...(data?.games ?? [])];
  const liveTotal = isPending ? null : (data?.total ?? 0) + (config.isDev ? 1 : 0);
  const upcoming = useUpcomingGames(isSchool);

  const showUpcoming = isSchool && filter === "upcoming";
  const loading = showUpcoming ? upcoming.loading : isPending;
  const empty = !loading && (showUpcoming ? upcoming.games.length === 0 : liveGames.length === 0);
  const count = (n: number | null) => (n == null ? "" : ` (${n})`);
  const options = [
    { label: `Live Games${count(liveTotal)}`, value: "live" },
    ...(isSchool ? [{ label: `Upcoming Games${count(upcoming.total)}`, value: "upcoming" }] : []),
  ];

  const liveActions = (row: GameRowData): RowAction[] => [
    { label: "Open game", icon: menuIcon("edit"), onSelect: () => router.push(routes.ui.gameRecap(row.id)) },
  ];
  const upcomingActions = (row: GameRowData): RowAction[] => [
    { label: "Edit game", icon: menuIcon("edit"), onSelect: () => router.push(routes.ui.editGame(row.id)) },
  ];

  let content;
  if (loading) {
    content = <Loader />;
  } else if (empty) {
    content = showUpcoming ? (
      <EmptyState
        icon="/icons/icon-calendar-24.svg"
        iconSize={24}
        size="sm"
        title="No upcoming games"
        description="Games you add to the schedule will show up here."
        action={<Button variant="glass" label="View Schedule" onClick={() => router.push(routes.ui.schedule)} className="px-6" />}
      />
    ) : (
      <EmptyState
        icon="/icons/icon-video-24.svg"
        iconSize={24}
        size="sm"
        title="No games are live right now"
        description="When a game starts, its score, viewers and stream will show up here."
        action={<Button variant="glass" label="View Schedule" onClick={() => router.push(routes.ui.schedule)} className="px-6" />}
      />
    );
  } else if (view === "rows") {
    content = showUpcoming ? (
      <GamesTable
        rows={upcoming.games.map((g) => scheduleGameRow(g))}
        middleHeader="Time"
        actionsFor={upcomingActions}
      />
    ) : (
      <GamesTable rows={liveGames.map((g) => liveGameRow(g, savedSchool))} middleHeader="Score" actionsFor={liveActions} />
    );
  } else {
    content = showUpcoming ? (
      // Figma: two 527px cards a row at 1070px, 16px apart both ways (one a row on narrower screens).
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {upcoming.games.map((game) => (
          <UpcomingCard key={game.id} game={game} />
        ))}
      </div>
    ) : (
      // Figma: three cards a row, 24px apart, from 1440px (90rem) as with the stat tiles; fewer below, so a team's
      // name and a three-digit score fit side by side.
      <div className="grid grid-cols-1 md:grid-cols-2 min-[90rem]:grid-cols-3 gap-6">
        {liveGames.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    );
  }

  return (
    // With nothing to show it keeps the design's 410px, the empty state at the top.
    <section
      className={cn(
        "rounded-[16px] border border-[#ffffff14] bg-[#ffffff0a] p-4 sm:p-6 flex flex-col gap-6 isolate",
        empty && "min-h-[410px]"
      )}
    >
      <div className="flex flex-wrap items-center gap-4">
        <h3 className="flex-1 min-w-0 font-display font-extrabold text-[28px] leading-9 uppercase text-white">Games</h3>
        {/* Figma "Controls": the games filter, then the view switcher, 16px apart. On phones the switcher stays
            beside the title and the filter takes the row under them. */}
        <div className="contents sm:flex sm:shrink-0 sm:items-center sm:gap-4">
          <FilterDropdown
            label="Games"
            variant="glass"
            icon={<Image src="/icons/icon-calendar-24.svg" alt="" width={24} height={24} className="size-6 shrink-0" />}
            options={options}
            value={showUpcoming ? "upcoming" : "live"}
            onChange={(v) => setFilter(v as GamesFilter)}
            clearable={false}
            align="right"
            checkSelected
            fullOnPhone
            className="max-sm:order-last"
          />
          <ViewSwitcher value={view} onChange={setView} />
        </div>
      </div>
      {content}
    </section>
  );
}
