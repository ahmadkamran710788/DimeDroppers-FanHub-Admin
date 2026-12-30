import EditTeamPage from "@/components/organization/teams/edit-team";

// ?from=teams: opened from the Teams list, so Back, Cancel and Save return there (else to the team's page).
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ teamId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [{ teamId }, { from }] = await Promise.all([params, searchParams]);
  return <EditTeamPage teamId={teamId} fromTeams={from === "teams"} />;
}
