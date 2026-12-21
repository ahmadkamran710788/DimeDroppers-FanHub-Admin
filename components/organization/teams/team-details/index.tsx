"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import BackLink from "@/components/common/back-link";
import Button from "@/components/common/button";
import type { Column } from "@/components/common/generic-table";
import RowActionsMenu from "@/components/common/row-actions-menu";
import Tabs from "@/components/common/tabs";
import { useSetup } from "@/context/setup";
import { sportRowIcon } from "@/components/organization/teams/sport-icons";
import { ACTIONS_COL, PERSON_COL, Text } from "@/components/organization/teams/team-details/columns";
import NextGameCard from "@/components/organization/teams/team-details/next-game-card";
import ParentsTab from "@/components/organization/teams/team-details/parents-tab";
import PeopleList, { type PeopleFilter } from "@/components/organization/teams/team-details/people-list";
import PersonCell from "@/components/organization/teams/team-details/person-cell";
import PlayersTab from "@/components/organization/teams/team-details/players-tab";
import ScheduleTab from "@/components/organization/teams/team-details/schedule-tab";
import StaffTab from "@/components/organization/teams/team-details/staff-tab";
import TeamCard from "@/components/organization/teams/team-details/team-card";
import TeamStatusPill from "@/components/organization/teams/team-details/team-status-pill";
import { useTeamFollowers, type TeamFollower } from "@/components/organization/teams/team-details/use-team-followers";
import { nextGame, useTeamGames } from "@/components/organization/teams/team-details/use-team-games";
import { useTeamPlayers, type RosterParent, type RosterPlayer } from "@/components/organization/teams/team-details/use-team-players";
import { useTeamStaff } from "@/components/organization/teams/team-details/use-team-staff";
import { useOrgTeams } from "@/components/organization/teams/use-org-teams";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";
import { routes } from "@/utils/routes";

// Figma 3.4's tab order.
const TABS = ["Players", "Schedule", "Staff", "Parents", "Followers"] as const;

type Tab = (typeof TABS)[number];

// The Fan Hub hero's colour when the school has none (Figma's teal).
const DEFAULT_COLOR = "#0B6F81";

// "Jaylen B.": a player's first name and last initial.
const shortName = (p: RosterPlayer) => [p.firstName, p.lastName ? `${p.lastName[0]}.` : ""].filter(Boolean).join(" ");

// Figma's "Parent · Jaylen B.": a parent follower with their player, found by the parent's email on the roster
// (the followers API gives only the relationship).
function relationOf(f: TeamFollower, parents: RosterParent[], players: RosterPlayer[]): string {
  if (f.type !== "Parent" || !f.email) return f.type;
  const email = f.email.toLowerCase();
  const kids = parents
    .filter((p) => p.email && p.email.toLowerCase() === email)
    .map((p) => players.find((pl) => pl.id === p.playerId))
    .filter((p): p is RosterPlayer => !!p)
    .map(shortName);
  return kids.length ? `Parent · ${kids.join(", ")}` : "Parent";
}

// Figma 3.6 Followers: the follower, their relation to the team, alerts (not in the API yet) and status. Removing a
// follower has no endpoint yet, so its action is shown disabled.
const followerColumns = (parents: RosterParent[], players: RosterPlayer[]): Column<TeamFollower>[] => [
  { header: "Follower", cls: PERSON_COL, cell: (f) => <PersonCell name={f.name} subtitle={f.email} /> },
  { header: "Relation", cls: "w-38 shrink-0", cell: (f) => <Text tall>{relationOf(f, parents, players)}</Text> },
  { header: "Alerts", cls: "w-22 shrink-0", cell: () => <Text>—</Text> },
  { header: "Status", cls: "w-24 shrink-0", cell: () => <TeamStatusPill label="Active" /> },
  {
    header: "Actions",
    cls: ACTIONS_COL,
    cell: (f) => (
      <RowActionsMenu
        ariaLabel={`Actions for ${f.name}`}
        items={[
          {
            label: "Remove follower",
            icon: <Image src="/icons/menu/trash.svg" alt="" width={16} height={16} className="size-4" />,
            onSelect: () => {},
            variant: "destructive",
            disabled: true,
          },
        ]}
      />
    ),
  },
];
const followerSearch = (f: TeamFollower) => [f.name, f.email, f.type];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

// Team detail (Figma 3.4–3.6): back link, the team's name and summary with Edit team, the roster tabs, and beside
// them the team's Fan Hub card and its next game.
export default function TeamDetailsPage({ teamId }: { teamId: string }) {
  const [tab, setTab] = useState<Tab>("Players");
  const router = useRouter();
  const { savedSchool } = useSetup();
  const { departments, teams, loading: teamsLoading } = useOrgTeams();
  const { staff, loading: staffLoading, reload: reloadStaff } = useTeamStaff(teamId);
  const { players, parents, loading: rosterLoading, reload: reloadRoster } = useTeamPlayers(teamId);
  const { followers, loading: followersLoading } = useTeamFollowers(teamId);
  const { games, loading: gamesLoading, now } = useTeamGames(teamId);
  const team = teams.find((t) => t.id === teamId);
  const department = departments.find((d) => d.teams.some((t) => t.id === teamId));
  const apiTeam = department?.teams.find((t) => t.id === teamId);
  const followerCols = useMemo(() => followerColumns(parents, players), [parents, players]);
  const followerFilters = useMemo<PeopleFilter<TeamFollower>[]>(
    () => [{ label: "Relation", value: (f) => relationOf(f, parents, players) }],
    [parents, players]
  );

  const back = <BackLink href={routes.ui.teams} label="Back to Teams" />;

  if (!team || !department || !apiTeam) {
    return (
      <div className="flex flex-col gap-10">
        {back}
        <p className="py-16 text-center text-sm text-white/60">
          {teamsLoading ? "Loading team…" : "This team could not be found."}
        </p>
      </div>
    );
  }

  const headCoach = staff.find((s) => s.role === "Head Coach")?.name ?? "—";
  const level = apiTeam.level ?? null;
  const season = savedSchool?.season ?? null;
  const description = [team.sport, level, season, `Head coach: ${headCoach}`].filter(Boolean).join(" · ");
  const information = `${[savedSchool?.teamName || savedSchool?.name, level, season].filter(Boolean).join(" · ")}.`;
  const logoUrl = apiTeam.logoUrl || savedSchool?.logoUrl || null;
  const sportIcon = sportRowIcon(team.sport);
  const schoolName = savedSchool?.name || "Home";

  return (
    <div className="flex flex-col gap-10">
      {back}

      <div className="flex flex-col sm:flex-row sm:items-center gap-6">
        <div className="flex-1 min-w-0 flex flex-col text-white">
          <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none break-words">
            {team.name}
          </h2>
          <p className="text-base leading-[26px]">{description}</p>
        </div>
        <Button variant="glass" label="Edit team" className="shrink-0 px-6 backdrop-blur-none" onClick={() => router.push(routes.ui.editTeam(teamId))} />
      </div>

      <div className="flex flex-col xl:flex-row xl:items-start gap-10">
        {/* Roster tabs */}
        <div className="flex-1 min-w-0 rounded-[8px] p-6 flex flex-col gap-6 isolate bg-[#ffffff0f] backdrop-blur-[24px]">
          <Tabs
            tabs={TABS}
            active={tab}
            onChange={setTab}
            size="card"
            className="overflow-x-auto overflow-y-hidden no-scrollbar"
            counts={{
              Players: players.length,
              Schedule: games.length,
              Staff: staff.length,
              Parents: parents.length,
              Followers: followers.length,
            }}
          />
          {tab === "Players" ? (
            <PlayersTab teamId={team.id} players={players} loading={rosterLoading} reload={reloadRoster} />
          ) : tab === "Schedule" ? (
            <ScheduleTab games={games} loading={gamesLoading} now={now} />
          ) : tab === "Staff" ? (
            <StaffTab teamId={team.id} staff={staff} loading={staffLoading} reload={reloadStaff} />
          ) : tab === "Parents" ? (
            <ParentsTab teamId={team.id} rows={parents} players={players} loading={rosterLoading} reload={reloadRoster} />
          ) : (
            <PeopleList
              key={tab}
              rows={followers}
              loading={followersLoading}
              columns={followerCols}
              getKey={(f) => f.id}
              searchFields={followerSearch}
              noun="followers"
              filters={followerFilters}
            />
          )}
        </div>

        {/* Side column: Figma's 348 beside the 736 tabs card (40 apart, 1084 in all). Wider screens keep that
            ratio; it never goes under 348, so at 1440 it is exactly 348. */}
        <div className="w-full xl:w-[max(348px,calc((100%_-_40px)*348/1084))] shrink-0 flex flex-col gap-10">
          <TeamCard
            name={team.name}
            logoUrl={logoUrl}
            initials={initials(team.name).slice(0, 2)}
            color={savedSchool?.colors?.primaryColor || DEFAULT_COLOR}
            sport={{ label: team.sport, icon: sportIcon }}
            information={information}
          />
          <NextGameCard
            game={nextGame(games, now)}
            loading={gamesLoading}
            school={{ name: initials(schoolName) || schoolName, logo: savedSchool?.logoUrl || FALLBACK_CREST }}
            sportIcon={sportIcon}
          />
        </div>
      </div>
    </div>
  );
}
