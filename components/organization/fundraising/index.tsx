"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import type { Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import EmptyState from "@/components/common/empty-state";
import PageHeading from "@/components/common/page-heading";
import Tabs from "@/components/common/tabs";
import AllCampaigns from "@/components/organization/fundraising/all-campaigns";
import GivingOverview from "@/components/organization/fundraising/giving-overview";
import FundraisingTeams from "@/components/organization/fundraising/fundraising-teams";
import StatCard from "@/components/organization/fundraising/stat-card";
import { useCampaigns } from "@/components/organization/fundraising/use-campaigns";
import { useDonationsByTeam } from "@/components/organization/fundraising/use-donations-by-team";
import { useOrgTeams } from "@/components/organization/teams/use-org-teams";
import Loader from "@/components/common/loader";
import TournamentFundraising from "@/components/organization/fundraising/tournament-fundraising";
import { orgKindOf, useAuth } from "@/context/auth";
import { formatMoney } from "@/utils/helper";
import { routes } from "@/utils/routes";
import type { Campaign, CampaignStats } from "@/utils/types/campaign";

const TABS = ["Teams", "Donations", "Donors", "Fundraisers", "Payouts"] as const;
type Tab = (typeof TABS)[number];

// The four stat cards, from GET /fanhub/org/campaigns/stats.
const statCards = (s: CampaignStats | null): Stat[] => [
  {
    label: "Total Raised",
    value: s ? formatMoney(s.totalRaised) : "—",
    tint: "rgba(101,193,98,0.5)",
    caption: s ? `${formatMoney(s.last30Days.raised)} in the last 30 days` : "",
  },
  {
    label: "Total Donations",
    value: s ? s.totalDonations.toLocaleString("en-US") : "—",
    tint: "rgba(99,139,254,0.5)",
    caption: s ? `${s.last30Days.donations.toLocaleString("en-US")} in the last 30 days` : "",
  },
  {
    label: "Active Campaigns",
    value: s ? String(s.campaigns.active) : "—",
    tint: "rgba(157,98,193,0.5)",
    caption: s ? `${s.activeCampaigns.progressPercent}% of ${formatMoney(s.activeCampaigns.goalTotal)} raised` : "",
  },
  {
    label: "Donors",
    value: s ? s.donors.toLocaleString("en-US") : "—",
    tint: "rgba(184,184,184,0.5)",
    caption: s ? `Average donation ${formatMoney(s.averageDonation)}` : "",
  },
];

// Tournaments raise per game of an event (their own page); schools per team. Nothing loads until the
// organisation type is known, so a tournament never calls the school endpoints.
export default function FundraisingPage() {
  const { org, isLoading } = useAuth();
  const kind = orgKindOf(org);
  if (kind === null) {
    // The profile didn't load (e.g. a network blip on /me): say so instead of spinning for ever.
    if (!isLoading && !org) {
      return (
        <div className="flex flex-col items-center gap-4 py-16 text-white">
          <p className="text-sm text-white/70">We couldn&apos;t load your organization.</p>
          <Button label="Try again" onClick={() => window.location.reload()} />
        </div>
      );
    }
    return <Loader />;
  }
  return kind === "tournament" ? <TournamentFundraising /> : <SchoolFundraising />;
}

// The three tabs the API can't fill yet (Figma 1381:10404, 1401:12726, 1401:12948).
const COMING_SOON: Record<"Donations" | "Donors" | "Payouts", string> = {
  Donations: "Soon you will see every donation here: who gave, how much and to which campaign.",
  Donors: "Soon you will see everyone who has supported your teams here.",
  Payouts: "Soon you will see the money sent to your school here.",
};

// A school's Fundraising (Figma 1375:13252): the title with Create Campaign, four stat tiles, the Giving Overview,
// then the Teams / Donations / Donors / Fundraisers / Payouts card.
function SchoolFundraising() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Teams");
  const { departments, loading: teamsLoading } = useOrgTeams();
  const { campaigns, stats, loading, reload } = useCampaigns();
  const { teams: teamDonations, loading: donationsLoading } = useDonationsByTeam();

  // Campaigns grouped by team, shown under a team when it is opened in the Teams tab.
  const campaignsByTeam = useMemo(
    () =>
      campaigns.reduce<Record<string, Campaign[]>>((acc, c) => {
        // A tournament campaign has no school team.
        if (c.teamId) (acc[c.teamId] ??= []).push(c);
        return acc;
      }, {}),
    [campaigns]
  );

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Fundraising"
        description="Manage fundraising campaigns, track donations and engage the community supporting your school."
        // Figma keeps the heading block 94px tall, with the 92px of text and the button centred in it.
        className="min-h-[94px]"
        descriptionClassName="max-w-none"
        actions={
          <Button
            variant="cta"
            label="Create Campaign"
            className="shrink-0 whitespace-nowrap"
            onClick={() => router.push(routes.ui.createFundraisingCampaign)}
          />
        }
      />

      {/* Figma: four 250px tiles 40px apart at 1440, the caption "Captions" (Inter Regular 14/19). */}
      <StatGrid className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 xl:gap-10">
        {statCards(stats).map((stat) => (
          <StatCard key={stat.label} {...stat} tall singleLineWide captionClassName="text-sm leading-[19px]" />
        ))}
      </StatGrid>

      {/* How the money raised splits across the teams (paid donations). */}
      <GivingOverview teams={teamDonations} loading={donationsLoading} />

      <div className="rounded-[8px] p-6 flex flex-col gap-6 isolate bg-[#ffffff0f]">
        {/* Figma's "Tab item": 38px tabs 6px under the 44px bar's top. */}
        <Tabs tabs={TABS} active={tab} onChange={setTab} counts={loading ? {} : { Fundraisers: campaigns.length }} size="panel" />

        {tab === "Teams" ? (
          <FundraisingTeams departments={departments} campaignsByTeam={campaignsByTeam} loading={teamsLoading || loading} />
        ) : tab === "Fundraisers" ? (
          <AllCampaigns campaigns={campaigns} loading={loading} onChanged={reload} />
        ) : (
          <EmptyState icon="/icons/icon-heart-24.svg" iconSize={24} size="sm" title={`${tab} are coming soon`} description={COMING_SOON[tab]} />
        )}
      </div>
    </div>
  );
}
