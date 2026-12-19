"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import EmptyState from "@/components/common/empty-state";
import Loader from "@/components/common/loader";
import GameCard from "@/components/organization/command-center/game-cards/game-card";
import { backendFetch } from "@/utils/api-call";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import type { LiveGame, LiveGamesPage } from "@/utils/types/command-center";

// How often the live scores and viewer counts are refetched.
const POLL_MS = 30_000;
const LIMIT = 20;

async function fetchLiveGames(eventId: string): Promise<LiveGamesPage> {
  const query = new URLSearchParams({ limit: String(LIMIT), ...(eventId && { eventId }) });
  const res = await backendFetch(`${routes.api.commandCenterLiveGames}?${query}`);
  const body = res.ok ? ((await res.json().catch(() => null)) as { data?: LiveGamesPage[] } | null) : null;
  const page = body?.data?.[0];
  // Thrown so a failed poll keeps the last games on screen.
  if (!page) throw new Error("Couldn't load the live games.");
  return page;
}

// Command Center Live Games: the org's games in play right now, from GET /command-center/live-games,
// polled with TanStack Query (paused while the tab is hidden). backendFetch, not apiCall, so a failed
// poll doesn't toast. `eventId` (a tournament's FanHubSchoolEvent id, "" for all) keeps the strip to
// that event; each event has its own query, so a switch shows the loader, not the old event's games.
export default function GameCards({ eventId = "" }: { eventId?: string }) {
  const router = useRouter();
  const { data, isPending } = useQuery({
    queryKey: ["command-center", "live-games", eventId],
    queryFn: () => fetchLiveGames(eventId),
    refetchInterval: POLL_MS,
  });
  const loading = isPending;
  const games: LiveGame[] = data?.games ?? [];
  const total = data?.total ?? 0;

  return (
    // Figma "Live games": three cards a row, 24px apart (fewer columns on narrower screens).
    // With nothing live it keeps the design's 410px, the empty state at the top.
    <section
      className={cn(
        "rounded-[16px] border border-[#ffffff14] bg-[#ffffff0a] p-6 flex flex-col gap-6 isolate",
        !loading && games.length === 0 && "min-h-[410px]"
      )}
    >
      <div className="flex items-center gap-4">
        <h3 className="flex-1 min-w-0 font-display font-extrabold text-[28px] leading-9 uppercase text-white">Live games</h3>
        <span className="text-[15px] font-medium leading-[18px] text-[#a8a8b3] whitespace-nowrap">{`${total} live now`}</span>
      </div>
      {loading ? (
        <Loader />
      ) : games.length === 0 ? (
        <EmptyState
          icon="/icons/icon-video-muted.svg"
          title="No games are live right now"
          description="When a game starts, its score, viewers and stream will show up here."
          action={<Button variant="glass" label="View schedule" onClick={() => router.push(routes.ui.schedule)} className="px-4" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </section>
  );
}
