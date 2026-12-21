import AddStaffPage from "@/components/organization/teams/team-details/add-staff";

export default async function Page({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  return <AddStaffPage teamId={teamId} />;
}
