import TeamDetailsPage from "@/components/organization/teams/team-details";
import { SCHOOL_TEAM_TABS, tabFromSlug } from "@/components/organization/teams/team-tabs";

// ?tab=schedule|players|staff|parents|followers|media opens that tab; Schedule without it.
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ teamId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [{ teamId }, { tab }] = await Promise.all([params, searchParams]);
  return <TeamDetailsPage teamId={teamId} initialTab={tabFromSlug(SCHOOL_TEAM_TABS, tab)} />;
}
