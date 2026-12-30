import EditStaffPage from "@/components/organization/teams/team-details/edit-staff";

export default async function Page({ params }: { params: Promise<{ teamId: string; staffId: string }> }) {
  const { teamId, staffId } = await params;
  return <EditStaffPage teamId={teamId} staffId={staffId} />;
}
