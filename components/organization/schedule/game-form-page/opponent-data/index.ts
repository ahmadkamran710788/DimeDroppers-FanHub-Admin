import { backendFetch } from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type {
  ResolvedScheduleTeams,
  ResolveTeamsResponse,
  ScheduleOpponent,
  ScheduleOpponentsResponse,
} from "@/utils/types/schedule";

export const OPPONENTS_PAGE_SIZE = 20;

export interface OpponentsPage {
  items: ScheduleOpponent[];
  isLast: boolean;
}

// One page of organisations on Fan Hub whose name matches `search`. No sport filter: the backend filters
// that on the organisation's own sports type, which would hide schools that have the team. Throws when the
// search fails, so the dropdown can say so.
export async function searchOpponents(search: string, page: number): Promise<OpponentsPage> {
  const res = await backendFetch(routes.api.scheduleOpponents, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ search: search.trim(), page, limit: OPPONENTS_PAGE_SIZE }),
  });
  if (!res.ok) throw new Error("Couldn't search organisations");
  const body = (await res.json()) as ScheduleOpponentsResponse;
  const result = body.data?.[0];
  return { items: result?.items ?? [], isLast: result?.pagination?.isLast ?? true };
}

export type TeamMatch =
  | { state: "ok"; teams: ResolvedScheduleTeams }
  // The backend's own message, e.g. "The opponent school has no team for this sport, level and gender".
  | { state: "error"; message: string };

interface MatchQuery {
  opponentSchoolId: string;
  sports: string;
  level?: string;
  gender?: string;
}

// The two teams saving the game would map (the backend's preview; writes nothing), or the 400 it would get.
export async function resolveTeams(query: MatchQuery, signal?: AbortSignal): Promise<TeamMatch> {
  const params = new URLSearchParams({ opponentSchoolId: query.opponentSchoolId, sports: query.sports });
  if (query.level) params.set("level", query.level);
  if (query.gender) params.set("gender", query.gender);
  const res = await backendFetch(`${routes.api.scheduleResolveTeams}?${params}`, { cache: "no-store", signal });
  const body = (await res.json().catch(() => null)) as (ResolveTeamsResponse & { message?: string }) | null;
  const teams = res.ok ? body?.data?.[0] : undefined;
  if (teams?.ownTeam && teams.opponentTeam) return { state: "ok", teams };
  return { state: "error", message: body?.message || "The teams couldn't be matched. Try again." };
}
