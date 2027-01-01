"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import BackLink from "@/components/common/back-link";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import type { Column } from "@/components/common/generic-table";
import RowActionsMenu from "@/components/common/row-actions-menu";
import StatusPill from "@/components/common/status-pill";
import Tabs from "@/components/common/tabs";
import { useSetup } from "@/context/setup";
import { sportRowIcon } from "@/components/organization/teams/sport-icons";
import { ACTIONS_COL, PERSON_COL, Text } from "@/components/organization/teams/team-details/columns";
import ParentsTab from "@/components/organization/teams/team-details/parents-tab";
import PeopleList, { type PeopleFilter } from "@/components/organization/teams/team-details/people-list";
import PersonCell from "@/components/organization/teams/team-details/person-cell";
import MediaTab from "@/components/organization/teams/team-details/media-tab";
import PlayersTab from "@/components/organization/teams/team-details/players-tab";
import ScheduleTab from "@/components/organization/teams/team-details/schedule-tab";
import StaffTab from "@/components/organization/teams/team-details/staff-tab";
import TeamStatusPill from "@/components/organization/teams/team-details/team-status-pill";
import { useTeamFollowers, type TeamFollower } from "@/components/organization/teams/team-details/use-team-followers";
import { useTeamGames } from "@/components/organization/teams/team-details/use-team-games";
import { keepTabInUrl, SCHOOL_TEAM_TABS, type SchoolTeamTab } from "@/components/organization/teams/team-tabs";
import { useTeamPlayers, type RosterParent, type RosterPlayer } from "@/components/organization/teams/team-details/use-team-players";
import { useTeamStaff } from "@/components/organization/teams/team-details/use-team-staff";
import { headCoachNames, teamSeason, useOrgTeams } from "@/components/organization/teams/use-org-teams";
import apiCall from "@/utils/api-call";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";
import { routes } from "@/utils/routes";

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

// Figma 3.6 Followers: the follower, their relation to the team, alerts (On / Off from the fan's own settings; "—"
// on a server that doesn't send them) and status, and Remove follower in the row menu.
const followerColumns = (
  parents: RosterParent[],
  players: RosterPlayer[],
  onRemove: (f: TeamFollower) => void
): Column<TeamFollower>[] => [
  { header: "Follower", cls: PERSON_COL, cell: (f) => <PersonCell name={f.name} subtitle={f.email} size="lg" avatarUrl={f.avatarUrl} /> },
  { header: "Relation", cls: "w-[237px] shrink-0", cell: (f) => <Text>{relationOf(f, parents, players)}</Text> },
  {
    header: "Alerts",
    cls: "w-[137px] shrink-0",
    cell: (f) => <Text>{f.alertsEnabled === null ? "—" : f.alertsEnabled ? "On" : "Off"}</Text>,
  },
  { header: "Status", cls: "w-[150px] shrink-0", cell: () => <TeamStatusPill label="Active" /> },
  {
    header: "Actions",
    cls: `${ACTIONS_COL} w-[99px]`,
    cell: (f) => (
      <RowActionsMenu
        ariaLabel={`Actions for ${f.name}`}
        items={[
          {
            label: "Remove follower",
            icon: <Image src="/icons/menu/trash.svg" alt="" width={16} height={16} className="size-4" />,
            onSelect: () => onRemove(f),
            variant: "destructive",
          },
        ]}
      />
    ),
  },
];
const followerSearch = (f: TeamFollower) => [f.name, f.email, f.type];

// Team detail (Figma 3.4–3.7): back link, the team's logo, name and summary with Edit Team, then the tabs card across
// the full width.
interface TeamDetailsPageProps {
  teamId: string;
  // From ?tab=, so a reload stays on the same tab.
  initialTab?: SchoolTeamTab;
}

export default function TeamDetailsPage({ teamId, initialTab = "Schedule" }: TeamDetailsPageProps) {
  const [tab, setTab] = useState<SchoolTeamTab>(initialTab);
  const openTab = (next: SchoolTeamTab) => {
    setTab(next);
    keepTabInUrl(next);
  };
  const router = useRouter();
  const { savedSchool } = useSetup();
  const { departments, teams, loading: teamsLoading } = useOrgTeams();
  const { staff, loading: staffLoading, reload: reloadStaff } = useTeamStaff(teamId);
  const { players, parents, loading: rosterLoading, reload: reloadRoster } = useTeamPlayers(teamId);
  const { followers, loading: followersLoading, removeLocal: removeFollowerLocal } = useTeamFollowers(teamId);
  const [removing, setRemoving] = useState<TeamFollower | null>(null);
  const { games, loading: gamesLoading, now } = useTeamGames(teamId);
  const team = teams.find((t) => t.id === teamId);
  const department = departments.find((d) => d.teams.some((t) => t.id === teamId));
  const apiTeam = department?.teams.find((t) => t.id === teamId);
  const followerCols = useMemo(() => followerColumns(parents, players, setRemoving), [parents, players]);
  const followerFilters = useMemo<PeopleFilter<TeamFollower>[]>(
    () => [{ label: "Relation", value: (f) => relationOf(f, parents, players) }],
    [parents, players]
  );

  // DELETE the follow, then take the row out of the list (and the tab's count with it).
  const removeFollower = async (f: TeamFollower) => {
    const result = await apiCall({
      endpoint: routes.api.rosterFollower(f.id, teamId),
      method: "DELETE",
      showSuccessToast: true,
      successMessage: `${f.name} removed from followers`,
    });
    if (result.success) removeFollowerLocal(f.id);
    return result.success;
  };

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

  // A team may have several head coaches. The staff list is fresh after an edit here; the departments list
  // stands in while it loads.
  const staffHeadCoaches = staff.filter((s) => s.roleValue === "HEAD_COACH").map((s) => s.name);
  const headCoach = (staffHeadCoaches.length > 0 ? staffHeadCoaches.join(", ") : headCoachNames(apiTeam)) ?? "—";
  const level = apiTeam.level ?? null;
  const season = teamSeason(apiTeam, savedSchool?.season);
  // Figma's meta line: the sport (with its icon), level, season and head coach, 16px apart.
  const headCoachLine = `${staffHeadCoaches.length > 1 ? "Head coaches" : "Head coach"}: ${headCoach}`;
  const meta = [level, season, headCoachLine].filter((m): m is string => !!m);
  const logoUrl = apiTeam.logoUrl || savedSchool?.logoUrl || null;
  const sportIcon = sportRowIcon(team.sport);

  return (
    <div className="flex flex-col gap-10">
      {back}

      <div className="flex flex-col sm:flex-row sm:items-center gap-6">
        {/* Figma "Team header": the 72px white logo disc, 16px from the name and the meta line. */}
        <div className="flex-1 min-w-0 flex items-center gap-4">
          <span className="relative size-[72px] shrink-0 overflow-hidden rounded-full bg-white">
            <Image
              src={logoUrl || FALLBACK_CREST}
              alt=""
              width={52}
              height={54}
              // An uploaded logo is a remote (signed) link with no configured image host.
              unoptimized={(logoUrl || FALLBACK_CREST).startsWith("http")}
              className="absolute left-[10px] top-[9px] w-[52px] h-[54px] max-w-none object-cover"
            />
          </span>
          <div className="flex-1 min-w-0 flex flex-col gap-1 text-white">
            {/* Figma "Title row": the name, then the green "Active" chip 12px after it (every team is active until
                the API returns a team status, as in the Teams table). */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="min-w-0 font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none break-words">
                {team.name}
              </h2>
              {/* Figma's chip label is Inter Medium 14/16 (the shared pill's is 12/16). */}
              <StatusPill label="Active" color="bg-success" textClassName="text-sm leading-4" />
            </div>
            <div className="min-w-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm leading-5 text-[#ffffffb3]">
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Image src={sportIcon} alt="" width={18} height={18} className="size-[18px] shrink-0 opacity-70" />
                {team.sport}
              </span>
              {meta.map((m) => (
                // Several head coaches can make a long line; it wraps on every screen, the rest stay on one line from sm.
                <span key={m} className={m === headCoachLine ? "min-w-0" : "min-w-0 sm:whitespace-nowrap"}>
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
        {/* Figma's "Button / Secondary": 124px wide. */}
        <Button variant="glass" label="Edit Team" className="shrink-0 min-w-[124px] px-6 backdrop-blur-none" onClick={() => router.push(routes.ui.editTeam(teamId))} />
      </div>

      {/* Tabs card */}
      <div className="min-w-0 rounded-[8px] p-4 sm:p-6 flex flex-col gap-6 isolate bg-[#ffffff0f]">
        <Tabs
          tabs={SCHOOL_TEAM_TABS}
          active={tab}
          onChange={openTab}
          // Figma's "Tab item"s (38px, 24px labels 6px under the bar's top, #a8a8a8 when not open) side by side,
          // their 8px side padding the only space between them.
          size="panel"
          className="gap-0"
          scroll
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
        ) : tab === "Media" ? (
          <MediaTab teamId={team.id} games={games} loading={gamesLoading} />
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

      <ConfirmModal
        isOpen={!!removing}
        onClose={() => setRemoving(null)}
        title="Remove Follower"
        message={`${removing?.name ?? "This fan"} will stop following ${team.name} and stop getting its alerts. Their role on the team doesn't change, and they can follow it again from the Fan Hub app.`}
        confirmLabel="Remove"
        busyLabel="Removing…"
        destructive
        onConfirm={() => (removing ? removeFollower(removing) : Promise.resolve(false))}
      />
    </div>
  );
}
