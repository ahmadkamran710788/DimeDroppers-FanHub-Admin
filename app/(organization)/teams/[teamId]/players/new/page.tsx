import AddPlayerPage from "@/components/organization/teams/team-details/add-player";

export default async function Page({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  return <AddPlayerPage teamId={teamId} />;
}
