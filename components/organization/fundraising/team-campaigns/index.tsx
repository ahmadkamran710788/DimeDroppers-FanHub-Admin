"use client";

import { useState } from "react";
import Pagination from "@/components/common/pagination";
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
import { cn } from "@/utils/cn";
import { formatMoney } from "@/utils/helper";
import type { Campaign } from "@/utils/types/campaign";

const PAGE_SIZE = 5;

// Figma 1401:10464 "Expanded · Campaigns" at its 1024px table: Campaign 360 (the rest when wider), Goal 112, Raised
// 136, Progress 176, Status 112, End date 128.
const COLUMNS = "grid grid-cols-[minmax(360px,1fr)_112px_136px_176px_112px_128px] @max-[1024px]:grid-cols-[minmax(0,360fr)_minmax(min-content,112fr)_minmax(min-content,120fr)_minmax(min-content,160fr)_minmax(min-content,100fr)_minmax(min-content,112fr)]";

// A team's campaigns under its row in the Teams tab, newest first, five a page.
export default function TeamCampaigns({ campaigns }: { campaigns: Campaign[] }) {
  const [page, setPage] = useState(1);
  const sorted = [...campaigns].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = sorted.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const to = Math.min(current * PAGE_SIZE, sorted.length);

  return (
    <div className={cn("p-6 max-sm:p-4 bg-[#ffffff0a]", RULE)} data-stack="wide">
      <div className={COLUMNS} data-table>
        <HeadCell className="pl-4">Campaign</HeadCell>
        <HeadCell className="justify-end">Goal</HeadCell>
        <HeadCell className="justify-end">Raised</HeadCell>
        <HeadCell className="justify-end pr-8">Progress</HeadCell>
        <HeadCell>Status</HeadCell>
        <HeadCell>End date</HeadCell>
        {rows.map((c) => (
          <div key={c.id} data-row className={cn("col-span-full grid grid-cols-subgrid items-center py-4 bg-[#ffffff0a]", RULE)}>
            <div data-main className="min-w-0 pl-4 pr-2">
              <CampaignNameCell campaign={c} />
            </div>
            <div data-label="Goal" className="px-2 flex justify-end">
              <span className={cn(BODY, "whitespace-nowrap")}>{formatMoney(c.goalAmount)}</span>
            </div>
            <div data-label="Raised" className="px-2">
              <RaisedCell campaign={c} />
            </div>
            <div data-label="Progress" className="pl-2 pr-8">
              <ProgressCell campaign={c} barClassName="w-[88px]" />
            </div>
            <div data-label="Status" className="px-2 flex">
              <CampaignStatusChip campaign={c} />
            </div>
            <div data-label="End date" className="px-2">
              <EndDateCell campaign={c} />
            </div>
          </div>
        ))}
      </div>
      <Pagination
        page={current}
        pageCount={pageCount}
        onChange={setPage}
        summary={`Showing ${from} to ${to} of ${sorted.length} ${sorted.length === 1 ? "campaign" : "campaigns"}`}
        className="px-2"
      />
    </div>
  );
}
