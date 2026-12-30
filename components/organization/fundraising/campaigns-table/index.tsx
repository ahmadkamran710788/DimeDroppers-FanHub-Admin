"use client";

import GenericTable, { type Column } from "@/components/common/generic-table";
import RowActionsMenu from "@/components/common/row-actions-menu";
import StatusPill from "@/components/common/status-pill";
import {
  CAMPAIGN_STATUS_COLOR,
  campaignStatusLabel,
  isCampaignEditable,
} from "@/components/organization/fundraising/campaign-status";
import { useCampaignActions } from "@/components/organization/fundraising/use-campaign-actions";
import { formatMoney } from "@/utils/helper";
import type { Campaign } from "@/utils/types/campaign";

// A picked end date is saved as the end of that day in UTC ("2026-11-10T23:59:59Z"): it shows as picked, as the
// form reads it (in the viewer's zone it would turn into the next day east of UTC: Nov 11 in Karachi). A game-day
// drive ends at a real time, which shows in the viewer's zone as before.
const PICKED_DAY = /T23:59:59(\.0+)?Z$/;
const formatEndDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(PICKED_DAY.test(iso) && { timeZone: "UTC" }),
  });


interface CampaignsTableProps {
  campaigns: Campaign[];
  // Refetches the campaigns (and stats) after an action changed one.
  onChanged: () => void;
  // Adds a Team column (the all-campaigns list; a team's own list doesn't need it).
  showTeam?: boolean;
  loading?: boolean;
  empty?: string;
}

// Fundraising campaigns with Edit / Launch / End / Reopen / Delete on each row (a tournament team's campaigns).
export default function CampaignsTable({
  campaigns,
  onChanged,
  showTeam = false,
  loading = false,
  empty = "This team has no campaigns yet.",
}: CampaignsTableProps) {
  const { actionsFor, confirmModal } = useCampaignActions(onChanged);

  const columns: Column<Campaign>[] = [
    {
      header: "Campaign",
      cls: "flex-1 min-w-[180px] py-4",
      cell: (c) => (
        <div className="flex flex-col gap-1 min-w-0 text-xs text-white">
          <span className="font-semibold leading-4.5">{c.title}</span>
          {c.description && <span className="font-normal leading-4.75 opacity-40 line-clamp-3">{c.description}</span>}
          {c.sponsorName && <span className="font-normal leading-4.75 opacity-60">{`Presented by ${c.sponsorName}`}</span>}
        </div>
      ),
    },
    ...(showTeam
      ? [{ header: "Team", cls: "w-40 shrink-0 py-4", cell: (c: Campaign) => <span className="leading-5">{c.team?.name ?? c.tournamentTeam?.name ?? "—"}</span> }]
      : []),
    { header: "Goal", cls: "w-[85px] shrink-0 py-4", cell: (c) => formatMoney(c.goalAmount) },
    {
      header: "Raised",
      cls: "w-[95px] shrink-0 py-4",
      cell: (c) => (
        <div className="flex flex-col leading-4">
          <span>{formatMoney(c.currentAmount)}</span>
          <span className="text-white/40">{`${c.donationCount} ${c.donationCount === 1 ? "donation" : "donations"}`}</span>
        </div>
      ),
    },
    {
      header: "Progress",
      cls: "w-[137px] shrink-0 py-4",
      cell: (c) => {
        const percent = Math.min(100, c.progressPercent);
        return (
          <div className="w-full flex flex-col gap-1">
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full h-2 rounded-full bg-black/40"
            >
              <div className="h-2 rounded-full bg-steel-blue" style={{ width: `${percent}%` }} />
            </div>
            <span className="text-xs text-white/60">{`${c.progressPercent}%`}</span>
          </div>
        );
      },
    },
    {
      header: "Status",
      cls: "w-[90px] shrink-0 py-4",
      cell: (c) => {
        const label = campaignStatusLabel(c);
        return <StatusPill label={label} color={CAMPAIGN_STATUS_COLOR[label]} className="px-2" />;
      },
    },
    {
      header: "End Date",
      cls: "w-[110px] shrink-0 py-4",
      cell: (c) => (
        <div className="flex flex-col leading-4">
          <span>{formatEndDate(c.endDate)}</span>
          {!c.isEnded && <span>{`(${c.daysLeft} ${c.daysLeft === 1 ? "Day" : "Days"} Left)`}</span>}
        </div>
      ),
    },
    {
      header: "Actions",
      cls: "w-[73px] shrink-0 py-4 justify-end",
      cell: (c) =>
        isCampaignEditable(c) ? (
          <RowActionsMenu ariaLabel={`Actions for ${c.title}`} className="bg-white/25 hover:bg-white/35" items={actionsFor(c)} />
        ) : (
          <span className="text-white/40">—</span>
        ),
    },
  ];

  return (
    <>
      <GenericTable stacked="wide" columns={columns} rows={campaigns} getKey={(c) => c.id} loading={loading} empty={empty} />
      {confirmModal}
    </>
  );
}
