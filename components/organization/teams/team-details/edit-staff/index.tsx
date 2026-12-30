"use client";

import { StaffForm } from "@/components/organization/teams/team-details/add-staff";
import { useTeamStaff } from "@/components/organization/teams/team-details/use-team-staff";
import { findTeam, useOrgTeams } from "@/components/organization/teams/use-org-teams";

// Edit staff member as a full page, in the Add staff member layout (Figma 3.9).
export default function EditStaffPage({ teamId, staffId }: { teamId: string; staffId: string }) {
  const { departments, loading: teamsLoading } = useOrgTeams();
  const { staff, loading: staffLoading } = useTeamStaff(teamId);
  const found = findTeam(departments, teamId);
  const member = staff.find((s) => s.id === staffId);
  if (!found || !member) {
    const loading = teamsLoading || staffLoading;
    return (
      <p className="py-16 text-center text-sm text-white/60">
        {loading ? "Loading staff member…" : found ? "This staff member could not be found." : "This team could not be found."}
      </p>
    );
  }
  return <StaffForm team={found.team} member={member} />;
}
