"use client";

import { useCallback, useEffect, useState } from "react";
import type { Team } from "@/components/organization/teams/data";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";

export interface TeamHeadCoach {
  staffId: string;
  name: string;
  fanId: string | null;
}

export interface DepartmentTeam {
  id: string;
  name: string;
  // Shown on scoreboards and game cards (e.g. "BVB"); null for none. Missing from servers without backend item 3.5.
  shortName?: string | null;
  level: string | null;
  // Boys / Girls / Coed; null when the team's name says nothing.
  gender?: string | null;
  // The team's season as typed on Add / Edit team ("Winter 2026"); null for none. Missing (undefined) from servers
  // without backend item 3.4, where the school's season stands in (see teamSeason).
  season?: string | null;
  logoUrl: string | null;
  // The team's head coaches (staff entries, listed before they accept the invite; fanId is null until then).
  // Empty for none. The panel's departments list sends headCoach (below) instead, so this may be missing.
  headCoaches?: TeamHeadCoach[];
  // The team's oldest active head coach (id is the staff entry id); null for none. What the panel's
  // GET /fanhub/org/departments sends since 30 Dec 2026, in place of headCoaches.
  headCoach?: { id: string; name: string } | null;
  // Active players on the roster, and active staff entries.
  athleteCount?: number;
  staffCount?: number;
}

// A sport ("department") and its teams.
export interface Department {
  id: string;
  name: string;
  teams: DepartmentTeam[];
}

// GET /fanhub/org/departments: `data` holds one entry with the org's sport departments and their teams.
interface DepartmentsResponse {
  data: { departments: Department[] }[];
}

// Ring around the crest, by sport, so teams of one sport read as a group.
const RING: Record<string, string> = { Basketball: "#9CA3AF", Football: "#3B84C9", Soccer: "#C0392B" };

export const sportRing = (sport: string) => RING[sport] ?? "#638BFE";

const toTeam = (department: Department, t: DepartmentTeam): Team => ({
  id: t.id,
  name: t.name,
  // The departments endpoint doesn't name the school; the sport already shows in its own column.
  schoolName: "",
  sport: department.name,
  level: t.level ?? "—",
  // The departments endpoint has no coach or roster counts yet.
  headCoach: "—",
  status: "Active",
  ring: sportRing(department.name),
});

// The organisation's sports and real teams. Each team id is the schoolTeamId the roster and staff
// calls take. `reload` refetches after a sport or team is added or edited (those calls clear the cache).
// `enabled` false skips the call (e.g. a tournament, which has no school teams).
export function useOrgTeams(enabled = true) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    apiCall<DepartmentsResponse>({ endpoint: routes.api.orgDepartments, method: "GET" }).then((result) => {
      if (cancelled) return;
      if (result.success) setDepartments(result.data?.data?.[0]?.departments ?? []);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [version, enabled]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const teams = departments.flatMap((d) => d.teams.map((t) => toTeam(d, t)));

  return { departments, teams, loading, reload };
}

// A team's season: its own, or the school's on a server that doesn't send team seasons yet. null for none.
export const teamSeason = (team: DepartmentTeam, schoolSeason?: string | null) =>
  team.season !== undefined ? team.season || null : schoolSeason || null;

// The season most of these teams share, for the Active Teams tile; null when none has one.
export function commonSeason(teams: DepartmentTeam[], schoolSeason?: string | null) {
  const counts = new Map<string, number>();
  for (const team of teams) {
    const season = teamSeason(team, schoolSeason);
    if (season) counts.set(season, (counts.get(season) ?? 0) + 1);
  }
  let best: string | null = null;
  for (const [season, n] of counts) if (!best || n > (counts.get(best) ?? 0)) best = season;
  return best;
}

// The team's head coaches by name ("Alex Morgan, Sam Lee"): every one when the server lists them all,
// else the one headCoach it sends. null for none.
export const headCoachNames = (team: DepartmentTeam) =>
  (team.headCoaches ?? []).map((c) => c.name).filter(Boolean).join(", ") || team.headCoach?.name || null;

// One team and the sport it's in, from the departments list; undefined until loaded or when it isn't there.
export function findTeam(departments: Department[], teamId: string) {
  for (const department of departments) {
    const team = department.teams.find((t) => t.id === teamId);
    if (team) return { team, department };
  }
  return undefined;
}
