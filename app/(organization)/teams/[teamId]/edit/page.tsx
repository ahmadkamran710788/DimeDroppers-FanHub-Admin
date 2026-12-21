import EditTeamPage from "@/components/organization/teams/edit-team";

export default async function Page({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  return <EditTeamPage teamId={teamId} />;
}
