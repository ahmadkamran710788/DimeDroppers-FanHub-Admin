"use client";

import { useEffect, useState } from "react";
import { gameStart } from "@/components/organization/schedule/game-date";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { ScheduleItem, ScheduleListResponse } from "@/utils/types/schedule";

// The schedules API caps a page at 100; a school's season is a few pages at most.
const PAGE_SIZE = 100;
const MAX_PAGES = 10;

// One team's games (no practices), oldest first. GET /fanhub/org/schedules has no team filter yet, so the
// school's list is read page by page and kept to the games the team plays.
export function useTeamGames(teamId: string) {
  const [games, setGames] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  // When the list was read: "now" for telling upcoming games from played ones.
  const [now, setNow] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const all: ScheduleItem[] = [];
      for (let page = 1; page <= MAX_PAGES; page++) {
        const result = await apiCall<ScheduleListResponse>({
          endpoint: routes.api.listSchedules,
          method: "GET",
          data: { page, limit: PAGE_SIZE, sortOrder: "asc" },
        });
        if (cancelled) return;
        const body = result.success ? result.data?.data?.[0] : undefined;
        all.push(...(body?.items ?? []));
        if (!body || body.pagination.isLast) break;
      }
      const seen = new Set<string>();
      const mine = all.filter((g) => {
        if (g.teamId !== teamId || g.activityType === "PRACTICE" || seen.has(g.id)) return false;
        seen.add(g.id);
        return true;
      });
      mine.sort((a, b) => new Date(gameStart(a)).getTime() - new Date(gameStart(b)).getTime());
      setGames(mine);
      setNow(Date.now());
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [teamId]);

  return { games, loading, now };
}

// The team's next game that hasn't been played or called off; null when none is scheduled.
export function nextGame(games: ScheduleItem[], now: number): ScheduleItem | null {
  return (
    games.find(
      (g) =>
        new Date(gameStart(g)).getTime() >= now &&
        g.status !== "cancelled" &&
        g.status !== "final" &&
        g.matchStatus !== "final"
    ) ?? null
  );
}
