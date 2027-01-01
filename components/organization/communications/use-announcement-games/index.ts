"use client";

import { useEffect, useMemo, useState } from "react";
import type { GameOption } from "@/components/organization/communications/games-picker";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { ScheduleGame, ScheduleGamesResponse } from "@/utils/types/schedule";

const DAY_MS = 24 * 60 * 60 * 1000;

const when = (iso: string, year: boolean) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(year && { year: "numeric" }) });
  return `${date}, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

const playsIn = (g: ScheduleGame, teamId: string) => g.home?.teamId === teamId || g.away?.teamId === teamId;

// The org's upcoming games for the New Announcement's Games list ("Twin Lakes vs Sparks, Jan 8, 6:00 PM"), only the
// picked team's when there is one. Loaded once; `loading` until the first answer.
export function useAnnouncementGames(teamId: string | null) {
  const [games, setGames] = useState<ScheduleGame[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // `from` is matched against `start`, which can be up to a day off the real time, so ask from a day earlier and
    // keep what is really upcoming below.
    const now = Date.now();
    apiCall<ScheduleGamesResponse>({
      endpoint: routes.api.listScheduleGames,
      method: "GET",
      data: { page: 1, limit: 100, sortOrder: "asc", from: new Date(now - DAY_MS).toISOString() },
    }).then((result) => {
      if (cancelled) return;
      const rows = result.success ? (result.data?.data?.[0]?.schedules ?? []) : [];
      setGames(rows.filter((g) => new Date(g.utcTime || g.start).getTime() >= now));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const options = useMemo<GameOption[]>(
    () =>
      games
        .filter((g) => !teamId || playsIn(g, teamId))
        .map((g) => {
          const start = g.utcTime || g.start;
          return { value: g.id, label: `${g.title}, ${when(start, false)}`, fullLabel: `${g.title}, ${when(start, true)}` };
        }),
    [games, teamId]
  );

  return { options, loading };
}
