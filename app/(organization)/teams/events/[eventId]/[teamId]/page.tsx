import TournamentTeamDetails from "@/components/organization/teams/tournament-team-details";
import { TOURNAMENT_TEAM_TABS, tabFromSlug } from "@/components/organization/teams/team-tabs";

// ?tab=players|parents|staff|followers|stats|schedule opens that tab; Players without it.
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string; teamId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [{ eventId, teamId }, { tab }] = await Promise.all([params, searchParams]);
  return <TournamentTeamDetails eventId={eventId} teamId={teamId} initialTab={tabFromSlug(TOURNAMENT_TEAM_TABS, tab)} />;
}
