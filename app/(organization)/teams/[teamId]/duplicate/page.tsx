import AddTeamPage from "@/components/organization/teams/add-team";

// Duplicate team: Add Team started from this team's name, activity, level and gender.
export default async function Page({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  return <AddTeamPage key={teamId} duplicateOf={teamId} />;
}
