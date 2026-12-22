"use client";

import { useEffect, useRef, useState } from "react";
import type { GameRequestConfig } from "@/components/organization/requests/config";
import { backendFetch } from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { GameRequest } from "@/utils/types/game-request";

// What the requests list doesn't carry, looked up for the rows on screen:
// - the game's school team, which "Message fan" opens the chat under, and whose roster has the fan's photo;
// - how many games the fan has kept score at / filmed, for the Rating column ("18 games scored").
// Every call is silent (backendFetch): a failed lookup only leaves the photo or the count out.

export interface RequestContext {
  // The game's schoolTeamId, once known (null when the game has no team).
  teamId?: string | null;
  // Past games the fan was this role's official at.
  games?: number;
  // The fan's photo, when they are on the team's roster.
  avatarUrl?: string | null;
}

interface RosterFan {
  id: string;
  avatarUrl?: string | null;
}

// One entry of GET /fanhub/org/roster/players?schoolTeamId=: the player, their fan account and their parents'.
interface RosterPlayer {
  firstName: string;
  lastName: string | null;
  number: string | null;
  onRoster: boolean;
  fan: RosterFan | null;
  parents: { fan: RosterFan | null }[];
}

// How a fan is linked to a team's roster.
interface RosterLink {
  label: string;
  avatarUrl?: string | null;
}

// The official columns of a past game, from GET /fanhub/org/schedules?officialFanId=.
type OfficialRow = Record<string, string | null | undefined>;

// The list endpoints wrap their payload in a one-element `data` array.
async function getData<T>(endpoint: string, params?: Record<string, string | number>): Promise<T | null> {
  try {
    const query = params ? `?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}` : "";
    const res = await backendFetch(`${endpoint}${query}`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T[] };
    return json.data?.[0] ?? null;
  } catch {
    return null;
  }
}

// "Jaylen Brooks" → "Jaylen B."
function shortName(first: string, last: string | null) {
  const initial = last?.trim().charAt(0);
  return initial ? `${first} ${initial}.` : first;
}

// The game's schoolTeamId (null when it has none or the lookup fails).
export async function fetchGameTeamId(gameId: string): Promise<string | null> {
  const game = await getData<{ teamId?: string | null }>(routes.api.getSchedule(gameId));
  return game?.teamId ?? null;
}

async function loadRoster(teamId: string): Promise<Map<string, RosterLink>> {
  const links = new Map<string, RosterLink>();
  try {
    const res = await backendFetch(`${routes.api.rosterPlayers}?schoolTeamId=${encodeURIComponent(teamId)}`, { cache: "no-store" });
    if (!res.ok) return links;
    const players = ((await res.json()) as { data?: RosterPlayer[] }).data ?? [];
    for (const p of players.filter((row) => row.onRoster)) {
      if (p.fan && !links.has(p.fan.id)) {
        links.set(p.fan.id, { label: p.number ? `Player · #${p.number}` : "Player", avatarUrl: p.fan.avatarUrl });
      }
      for (const parent of p.parents) {
        // A parent of two players on the team is named after the first.
        if (parent.fan && !links.has(parent.fan.id)) {
          links.set(parent.fan.id, { label: `Parent · ${shortName(p.firstName, p.lastName)}`, avatarUrl: parent.fan.avatarUrl });
        }
      }
    }
  } catch {
    // Silent: the fan line falls back to "Fan".
  }
  return links;
}

// Past games this fan was the official scorekeeper / videographer of (up to the latest 100 they officiated).
async function loadOfficialCount(fanId: string, columns: readonly string[]): Promise<number> {
  const body = await getData<{ items?: OfficialRow[] }>(routes.api.listSchedules, {
    officialFanId: fanId,
    view: "past",
    limit: 100,
  });
  // officialFanId matches any official seat, so count only this role's.
  return (body?.items ?? []).filter((game) => columns.some((column) => game[column] === fanId)).length;
}

export function useRequestContext(requests: GameRequest[], config: GameRequestConfig) {
  const [context, setContext] = useState<Record<string, RequestContext>>({});
  // Caches for this page visit: one lookup per game, team and fan.
  const gameTeams = useRef(new Map<string, Promise<string | null>>());
  const rosters = useRef(new Map<string, Promise<Map<string, RosterLink>>>());
  const counts = useRef(new Map<string, Promise<number>>());

  useEffect(() => {
    let cancelled = false;
    const cached = <T>(cache: Map<string, Promise<T>>, key: string, load: () => Promise<T>) => {
      const hit = cache.get(key);
      if (hit) return hit;
      const next = load();
      cache.set(key, next);
      return next;
    };

    requests.forEach(async (r) => {
      const teamId = await cached(gameTeams.current, r.game.id, () => fetchGameTeamId(r.game.id));
      const [link, games] = await Promise.all([
        teamId ? cached(rosters.current, teamId, () => loadRoster(teamId)).then((roster) => roster.get(r.fan.id)) : undefined,
        cached(counts.current, `${config.role}:${r.fan.id}`, () => loadOfficialCount(r.fan.id, config.officialColumns)),
      ]);
      if (cancelled) return;
      setContext((prev) => ({ ...prev, [r.id]: { teamId, games, avatarUrl: link?.avatarUrl } }));
    });

    return () => {
      cancelled = true;
    };
  }, [requests, config]);

  return context;
}
