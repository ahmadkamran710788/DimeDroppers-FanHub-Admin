"use client";

import { useCallback, useEffect, useState } from "react";
import OrgCrest from "@/components/common/org-crest";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Loader from "@/components/common/loader";
import StatusPill from "@/components/common/status-pill";
import Tabs from "@/components/common/tabs";
import PlayersTab from "@/components/organization/teams/tournament-team-details/players-tab";
import TeamRolesTab from "@/components/organization/teams/tournament-team-details/team-roles-tab";
import { useTeamRoles } from "@/components/organization/teams/tournament-team-details/use-team-roles";
import { keepTabInUrl, TOURNAMENT_TEAM_TABS, type TournamentTeamTab } from "@/components/organization/teams/team-tabs";
import apiCall from "@/utils/api-call";
import { cn } from "@/utils/cn";
import { GAME_CARD } from "@/utils/constants/game-card";
import { routes } from "@/utils/routes";
import type {
  DivisionTeamsTreeResponse,
  ExposureListResponse,
  ExposurePlayer,
  TournamentScheduleGame,
  TournamentScheduleResponse,
  TreeTeam,
} from "@/utils/types/exposure-event";

// The API caps a page at 100; one team rarely plays more in an event.
const GAMES_LIMIT = 100;

// The final score from the team's side: "W 34–8" / "L 7–37" / "T 10–10".
function teamResult(g: TournamentScheduleGame, teamId: string): string {
  if (!g.finalScore) return g.result ?? "—";
  const isHome = g.home.teamId === teamId;
  const [mine, theirs] = isHome ? [g.finalScore.home, g.finalScore.away] : [g.finalScore.away, g.finalScore.home];
  return `${mine > theirs ? "W" : mine < theirs ? "L" : "T"} ${mine}–${theirs}`;
}

// The real start (`start` is the venue's wall-clock time written with a "Z").
const startOf = (g: TournamentScheduleGame) => g.utcTime || g.start;

const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

interface TeamInfo {
  team: TreeTeam;
  eventName: string;
  divisionName: string | null;
}

interface Loaded {
  info: TeamInfo | null;
  players: ExposurePlayer[];
  games: TournamentScheduleGame[];
}

// A tournament team's page (an Exposure team of one event), laid out like a school team's: header and
// Players / Parents / Staff / Followers tabs, plus Stats and Schedule. Players come from GET
// /exposure/teams/{id}/players; the schedule is the team's games in the event, by team id (GET
// /exposure/schedules?eventId&teamId). Staff and Parents are the team-roles invitations and members. The followers list and
// stats have no tournament API yet.
interface TournamentTeamDetailsProps {
  eventId: string;
  teamId: string;
  // From ?tab=, so a reload stays on the same tab.
  initialTab?: TournamentTeamTab;
}

export default function TournamentTeamDetails({ eventId, teamId, initialTab = "Players" }: TournamentTeamDetailsProps) {
  const [tab, setTab] = useState<TournamentTeamTab>(initialTab);
  const openTab = (next: TournamentTeamTab) => {
    setTab(next);
    keepTabInUrl(next);
  };
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const roles = useTeamRoles(teamId);

  // After an invite or a withdrawal: load the roster again (the invite saves the email on the player).
  const reloadPlayers = useCallback(() => {
    apiCall<ExposureListResponse<ExposurePlayer>>({ endpoint: routes.api.exposureTeamPlayers(teamId), method: "GET" }).then((r) => {
      if (r.success) setLoaded((prev) => (prev ? { ...prev, players: r.data?.data ?? [] } : prev));
    });
  }, [teamId]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiCall<DivisionTeamsTreeResponse>({
        endpoint: routes.api.exposureEventsDivisionTeams,
        method: "GET",
        data: { eventId, page: 1, limit: 1 },
      }),
      apiCall<ExposureListResponse<ExposurePlayer>>({ endpoint: routes.api.exposureTeamPlayers(teamId), method: "GET" }),
      apiCall<TournamentScheduleResponse>({
        endpoint: routes.api.exposureSchedules,
        method: "GET",
        data: { eventId, teamId, page: 1, limit: GAMES_LIMIT },
      }),
    ]).then(([tree, players, games]) => {
      if (cancelled) return;
      const event = tree.success ? tree.data?.data?.[0]?.events?.[0] : undefined;
      let info: TeamInfo | null = null;
      for (const d of event?.divisions ?? []) {
        const team = d.teams.find((t) => t.id === teamId);
        if (team) info = { team, eventName: event!.name, divisionName: d.name };
      }
      const loose = event?.unassigned?.teams.find((t) => t.id === teamId);
      if (!info && loose && event) info = { team: loose, eventName: event.name, divisionName: null };
      setLoaded({
        info,
        players: players.success ? (players.data?.data ?? []) : [],
        games: (games.success ? (games.data?.data?.[0]?.items ?? []) : []).sort(
          (a, b) => new Date(startOf(a)).getTime() - new Date(startOf(b)).getTime()
        ),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [eventId, teamId]);

  const back = (
    <Link
      href={routes.ui.teams}
      className="self-start flex items-center gap-3 text-base leading-6 font-medium text-white hover:opacity-80 transition-opacity"
    >
      <ArrowLeft className="size-6" strokeWidth={1.5} />
      Back to Teams
    </Link>
  );

  if (!loaded || !loaded.info) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        {loaded ? <p className="py-16 text-center text-sm text-white/60">This team could not be found.</p> : <Loader />}
      </div>
    );
  }

  const { team, eventName, divisionName } = loaded.info;

  const games = loaded.games;

  const meta = [
    divisionName,
    team.pool && `Pool ${team.pool}`,
    team.grade && `Grade ${team.grade}`,
    team.age,
    team.gender && team.gender !== "unspecified" ? team.gender : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-8">
      {back}

      {/* Team header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <OrgCrest size={80} className="p-1 border-white/60" />
        <div className="flex flex-col gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display font-black text-[32px] sm:text-[40px] uppercase text-white leading-none min-w-0 wrap-break-word">{team.name}</h2>
            <StatusPill label="Active" color="bg-success" />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-white/75">
            <span>{eventName}</span>
            {meta.map((m) => (
              <span key={m as string} className="capitalize">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="min-w-0 rounded-[8px] p-4 sm:p-6 flex flex-col gap-6 isolate bg-surface-07">
        <Tabs scroll tabs={TOURNAMENT_TEAM_TABS} active={tab} onChange={openTab} counts={{ Players: loaded.players.length, Followers: team.followerCount, Schedule: games.length }} />
        {tab === "Players" ? (
          <PlayersTab
            fanHubTeamId={teamId}
            players={loaded.players}
            members={roles.members}
            loading={roles.loading}
            onChanged={() => {
              reloadPlayers();
              roles.reload();
            }}
          />
        ) : tab === "Parents" ? (
          <TeamRolesTab kind="parent" fanHubTeamId={teamId} players={loaded.players} {...roles} />
        ) : tab === "Staff" ? (
          <TeamRolesTab kind="staff" fanHubTeamId={teamId} players={loaded.players} {...roles} />
        ) : tab === "Followers" ? (
          <p className="py-16 text-center text-sm text-white/60">
            {`${team.followerCount} ${team.followerCount === 1 ? "fan follows" : "fans follow"} this team. The list of followers is not available for tournament teams yet.`}
          </p>
        ) : tab === "Stats" ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-sm:gap-3">
            {[
              { label: "Games", value: games.length },
              { label: "Played", value: games.filter((g) => g.finalScore || g.result).length },
              { label: "Followers", value: team.followerCount },
              { label: "Players", value: loaded.players.length },
            ].map((s) => (
              <div key={s.label} className="rounded-[8px] p-4 max-[389px]:p-3 bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-xs text-white/60 uppercase">{s.label}</span>
                <span className="font-display font-black max-sm:font-extrabold text-3xl max-sm:text-[28px] text-white leading-none">{s.value}</span>
              </div>
            ))}
            <p className="col-span-full text-xs text-white/50">
              From this event&apos;s synced games. Player and game stats aren&apos;t available for tournament teams yet.
            </p>
          </div>
        ) : (
          <div className="@container overflow-x-auto">
            <div className="@max-[640px]:hidden flex items-center border-b border-white/20">
              {["GAME", "DATE & TIME", "LOCATION", "RESULT"].map((label, i) => (
                <div key={label} className={cn("h-10 px-2 bg-white/10 flex items-center", ["flex-1 min-w-[220px]", "w-56", "w-56", "w-28 justify-center"][i])}>
                  <span className="text-white text-xs font-semibold uppercase leading-4">{label}</span>
                </div>
              ))}
            </div>
            {games.length === 0 ? (
              <div className="flex justify-center items-center py-12 text-white/40 text-sm">No games available for this team.</div>
            ) : (
              games.map((g) => (
                <div key={g.id} className={cn("flex items-center border-b border-white/10 text-sm text-white", GAME_CARD.row)}>
                  <div className={cn("flex-1 min-w-[220px] px-2 py-4 font-semibold break-words", GAME_CARD.cell)}>{`${g.home.teamName ?? "TBD"} vs ${g.away.teamName ?? "TBD"}`}</div>
                  <div className={cn("w-56 px-2 py-4", GAME_CARD.line)}>{fmtWhen(startOf(g))}</div>
                  <div className={cn("w-56 px-2 py-4 break-words text-white/80", GAME_CARD.line)}>{g.location ?? "—"}</div>
                  <div className={cn("w-28 px-2 py-4 flex justify-center whitespace-nowrap", GAME_CARD.cell, "@max-[640px]:order-1")}>{teamResult(g, teamId)}</div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
