"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import FilterDropdown from "@/components/common/filter-dropdown";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import SearchInput from "@/components/common/search-input";
import {
  BODY,
  CampaignNameCell,
  CampaignStatusChip,
  EndDateCell,
  HeadCell,
  ProgressCell,
  RaisedCell,
  RULE,
} from "@/components/organization/fundraising/campaign-cells";
import { campaignStatusLabel, type CampaignStatusLabel } from "@/components/organization/fundraising/campaign-status";
import { hasCampaignActions, useCampaignActions } from "@/components/organization/fundraising/use-campaign-actions";
import { cn } from "@/utils/cn";
import { formatMoney } from "@/utils/helper";
import type { Campaign } from "@/utils/types/campaign";

const PAGE_SIZE = 10;

const STATUSES: CampaignStatusLabel[] = ["Active", "Draft", "Ended", "Cancelled"];

// Figma 1379:10202 at its 1072px table: Campaign 288 (the rest when wider), Team 144, Goal 80, Raised 112, Progress
// 144, Status 96, End date 120, Actions 88.
const COLUMNS = "grid grid-cols-[minmax(288px,1fr)_144px_80px_112px_144px_96px_120px_88px] @max-[1072px]:grid-cols-[minmax(0,260fr)_minmax(0,144fr)_minmax(min-content,80fr)_minmax(min-content,104fr)_minmax(min-content,136fr)_minmax(min-content,88fr)_minmax(min-content,112fr)_minmax(min-content,72fr)]";

interface AllCampaignsProps {
  campaigns: Campaign[];
  loading: boolean;
  onChanged: () => void;
}

// The Fundraisers tab (Figma 1379:10202): every campaign of the organisation, newest first, searched by title,
// description, team or sponsor and filtered by status, ten a page, with each running campaign's menu.
export default function AllCampaigns({ campaigns, loading, onChanged }: AllCampaignsProps) {
  const [status, setStatus] = useState<CampaignStatusLabel | "">("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const { actionsFor, confirmModal } = useCampaignActions(onChanged);

  const counts = useMemo(() => {
    const byStatus: Record<CampaignStatusLabel, number> = { Active: 0, Draft: 0, Ended: 0, Cancelled: 0 };
    campaigns.forEach((c) => byStatus[campaignStatusLabel(c)]++);
    return byStatus;
  }, [campaigns]);

  const statusOptions = [
    { label: `All Statuses (${campaigns.length})`, value: "" },
    ...STATUSES.map((s) => ({ label: `${s} (${counts[s]})`, value: s })),
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns
      .filter(
        (c) =>
          (!status || campaignStatusLabel(c) === status) &&
          (!q ||
            [c.title, c.description, c.team?.name ?? c.tournamentTeam?.name, c.sponsorName].some((v) => v?.toLowerCase().includes(q)))
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [campaigns, status, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const to = Math.min(current * PAGE_SIZE, filtered.length);

  return (
    <>
      {/* Figma: the search and the status selector 24px apart. */}
      <div className="flex max-sm:flex-wrap items-start gap-6 max-sm:gap-4">
        <SearchInput
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search campaigns"
          aria-label="Search campaigns"
          className="flex-1 min-w-0 max-sm:basis-full"
        />
        <FilterDropdown
          variant="glass"
          // Figma 1754:1798: the check-circle before the label (16px in, 8px gaps, on 15% white).
          icon={<Image src="/icons/icon-filter-status-24.svg" alt="" width={24} height={24} className="size-6 shrink-0" />}
          label={statusOptions[0].label}
          options={statusOptions}
          value={status}
          onChange={(v) => {
            setStatus(v as CampaignStatusLabel | "");
            setPage(1);
          }}
          align="right"
          // A tick by the picked status, as Figma draws the open menu.
          checkSelected
          // "All Statuses" stays picked when chosen again.
          clearable={false}
          // Figma 1401:11677: a 1px white stroke inside the trigger while the menu is open.
          className="shrink-0 [&>button[aria-expanded=true]]:ring-1 [&>button[aria-expanded=true]]:ring-inset [&>button[aria-expanded=true]]:ring-white"
        />
      </div>

      <div className="flex flex-col">
        <div className="overflow-x-auto" data-stack="wide">
          <div className={COLUMNS} data-table>
            <HeadCell className="pl-4">Campaign</HeadCell>
            <HeadCell>Team</HeadCell>
            <HeadCell className="justify-end">Goal</HeadCell>
            <HeadCell className="justify-end">Raised</HeadCell>
            <HeadCell className="justify-end pr-6">Progress</HeadCell>
            <HeadCell>Status</HeadCell>
            <HeadCell>End date</HeadCell>
            <HeadCell className="justify-end pr-4">Actions</HeadCell>

            {loading ? (
              <div className="col-span-full flex justify-center py-12">
                <Loader />
              </div>
            ) : rows.length === 0 ? (
              <p className="col-span-full py-12 text-center text-sm text-white/40">
                {campaigns.length === 0 ? "No campaigns yet." : "No campaigns match your search or filter."}
              </p>
            ) : (
              rows.map((c) => (
                <div key={c.id} data-row className={cn("col-span-full grid grid-cols-subgrid items-center py-4 bg-[#ffffff0a]", RULE)}>
                  <div data-main className="min-w-0 pl-4 pr-2">
                    <CampaignNameCell campaign={c} />
                  </div>
                  <div data-label="Team" className="min-w-0 px-2">
                    {/* Long team names ("TWIN LAKES Boys Basketball Team") wrap to two lines. */}
                    <p className={cn(BODY, "line-clamp-2")}>{c.team?.name ?? c.tournamentTeam?.name ?? "—"}</p>
                  </div>
                  <div data-label="Goal" className="px-2 flex justify-end">
                    <span className={cn(BODY, "whitespace-nowrap")}>{formatMoney(c.goalAmount)}</span>
                  </div>
                  <div data-label="Raised" className="px-2">
                    <RaisedCell campaign={c} />
                  </div>
                  <div data-label="Progress" className="pl-2 pr-6">
                    <ProgressCell campaign={c} barClassName="w-[72px]" />
                  </div>
                  <div data-label="Status" className="px-2 flex">
                    <CampaignStatusChip campaign={c} />
                  </div>
                  <div data-label="End date" className="px-2">
                    <EndDateCell campaign={c} />
                  </div>
                  <div data-menu className="pl-2 pr-4 flex justify-end">
                    {hasCampaignActions(c) && (
                      <RowActionsMenu
                        ariaLabel={`Actions for ${c.title}`}
                        items={actionsFor(c)}
                      />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        {!loading && filtered.length > 0 && (
          <Pagination
            page={current}
            pageCount={pageCount}
            onChange={setPage}
            summary={`Showing ${from} to ${to} of ${filtered.length} ${filtered.length === 1 ? "campaign" : "campaigns"}`}
            className="px-2"
          />
        )}
      </div>
      {confirmModal}
    </>
  );
}
