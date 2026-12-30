import EditPlayerPage from "@/components/organization/teams/team-details/edit-player";

export default async function Page({ params }: { params: Promise<{ teamId: string; playerId: string }> }) {
  const { teamId, playerId } = await params;
  return <EditPlayerPage teamId={teamId} playerId={playerId} />;
}
