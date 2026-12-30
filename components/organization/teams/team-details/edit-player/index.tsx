"use client";

import { PlayerForm } from "@/components/organization/teams/team-details/add-player";
import { useTeamPlayers } from "@/components/organization/teams/team-details/use-team-players";
import { findTeam, useOrgTeams } from "@/components/organization/teams/use-org-teams";

// Edit player as a full page, in the Add player layout (Figma 3.8).
export default function EditPlayerPage({ teamId, playerId }: { teamId: string; playerId: string }) {
  const { departments, loading: teamsLoading } = useOrgTeams();
  const { players, loading: playersLoading } = useTeamPlayers(teamId);
  const found = findTeam(departments, teamId);
  const player = players.find((p) => p.id === playerId);
  if (!found || !player) {
    const loading = teamsLoading || playersLoading;
    return (
      <p className="py-16 text-center text-sm text-white/60">
        {loading ? "Loading player…" : found ? "This player could not be found." : "This team could not be found."}
      </p>
    );
  }
  return <PlayerForm team={found.team} sport={found.department.name} player={player} />;
}
