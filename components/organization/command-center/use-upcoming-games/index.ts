"use client";

import { useEffect, useState } from "react";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { ScheduleItem, ScheduleListResponse } from "@/utils/types/schedule";

// The API's largest page.
const PAGE_LIMIT = 100;

// One page of the school's upcoming games, soonest first.
async function fetchPage(page: number) {
  const result = await apiCall<ScheduleListResponse>({
    endpoint: routes.api.listSchedules,
    method: "GET",
    data: { view: "upcoming", page, limit: PAGE_LIMIT, sortOrder: "asc" },
  });
  return result.success ? result.data?.data?.[0] : undefined;
}

// All of the school's next games (GET /schedules?view=upcoming, page by page) and how many there are, for the
// dashboard's Upcoming Games view, so the list shows every game the dropdown counts. `enabled` false (a tournament)
// skips the call.
export function useUpcomingGames(enabled: boolean) {
  const [games, setGames] = useState<ScheduleItem[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(enabled);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    (async () => {
      const first = await fetchPage(1);
      const all = [...(first?.items ?? [])];
      const count = first ? (first.pagination?.total ?? all.length) : 0;
      // Later pages until every counted game is in (stops on an empty or failed page).
      for (let page = 2; all.length < count && !cancelled; page++) {
        const next = await fetchPage(page);
        if (!next?.items.length) break;
        all.push(...next.items);
      }
      if (cancelled) return;
      setGames(all);
      setTotal(count);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { games, total, loading };
}
