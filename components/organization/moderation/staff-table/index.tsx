"use client";

import { useRouter } from "next/navigation";
import EmptyState from "@/components/common/empty-state";
import Loader from "@/components/common/loader";
import RowActionsMenu from "@/components/common/row-actions-menu";
import StatusPill from "@/components/common/status-pill";
import { STAFF_STATUS, fmtDate, type StaffRole } from "@/components/organization/moderation/data";
import type { ModeratedStaff } from "@/components/organization/moderation/use-moderation";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";

// Fan, status, what was affected, date, actions.
const COLUMNS = "grid grid-cols-[minmax(200px,1fr)_160px_minmax(240px,1.4fr)_128px_72px] min-w-[800px]";
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
const HEAD = "py-3 px-2 text-xs font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap";

const PAGES: Record<StaffRole, { pool: string; requests: string }> = {
  Scorekeeper: { pool: routes.ui.scorekeepers, requests: routes.ui.scorekeeperRequests },
  Videographer: { pool: routes.ui.videographers, requests: routes.ui.videographerRequests },
};

interface StaffTableProps {
  role: StaffRole;
  rows: ModeratedStaff[];
  loading: boolean;
  error: string | null;
  // Some rows are hidden by the search or filter.
  filtered: boolean;
}

// What a row means: a scorekeeper pool can only lose a fan to Fan Hub moderation (the org has no revoke), a videographer
// pool can lose one to either.
const detailOf = (row: ModeratedStaff) => {
  if (row.kind === "REQUEST") return row.game ?? "A game request";
  return row.role === "Scorekeeper"
    ? "Taken out of your scorekeeper pool by Fan Hub moderation"
    : "No longer in your videographer pool (revoked by you or by Fan Hub moderation)";
};

// The scorekeepers or videographers Fan Hub moderation took off a role: out of the pool, or their waiting game requests
// turned down. Nothing here gives the role back; the org finds someone else for those games.
export default function StaffTable({ role, rows, loading, error, filtered }: StaffTableProps) {
  const router = useRouter();
  const noun = role.toLowerCase();
  return (
    <div className="overflow-x-auto" data-stack="wide">
      <div className={COLUMNS} data-table>
        <div data-head className={cn("col-span-full grid grid-cols-subgrid h-10 bg-[#ffffff14]", RULE)}>
          <span className={cn(HEAD, "pl-4")}>Fan</span>
          <span className={HEAD}>Status</span>
          <span className={HEAD}>Affected</span>
          <span className={HEAD}>Date</span>
          <span className={cn(HEAD, "pr-4 text-right")}>Actions</span>
        </div>

        {loading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader />
          </div>
        ) : error ? (
          <p className="col-span-full py-12 text-center text-sm text-[#ff8080]">{error}</p>
        ) : rows.length === 0 ? (
          <div className="col-span-full py-6">
            <EmptyState
              size="sm"
              icon="/icons/nav/users.svg"
              iconSize={24}
              title={filtered ? `No ${noun}s match` : `No ${noun}s removed`}
              description={
                filtered
                  ? "Try another search or filter."
                  : `${role}s Fan Hub moderation takes off your games or out of your pool show up here.`
              }
            />
          </div>
        ) : (
          rows.map((row) => {
            const status = STAFF_STATUS[row.kind];
            const page = PAGES[role];
            return (
              <div key={row.id} data-row className={cn("col-span-full grid grid-cols-subgrid items-center bg-[#ffffff0a]", RULE)}>
                <div data-main className="min-w-0 pl-4 pr-2 py-4 flex flex-col gap-1">
                  <span className="text-base font-semibold leading-6 text-white truncate">{row.fanName}</span>
                  <span className="text-xs leading-[19px] text-[#ffffff99] truncate">{row.fanEmail || "—"}</span>
                </div>
                <span data-label="Status" className="px-2 py-4 flex">
                  <StatusPill label={status.label} color={status.color} textClassName={status.text} />
                </span>
                <div data-label="Affected" data-wide className="min-w-0 px-2 py-4 flex flex-col gap-1">
                  <span className="text-sm leading-5 text-white">{detailOf(row)}</span>
                  {row.note && <span className="text-xs leading-[19px] text-[#ffffff99]">{row.note}</span>}
                </div>
                <span data-label="Date" className="px-2 py-4 text-sm leading-5 text-white whitespace-nowrap">{fmtDate(row.date)}</span>
                <div data-menu className="pl-2 pr-4 py-4 flex justify-end">
                  <RowActionsMenu
                    ariaLabel={`Actions for ${row.fanName}`}
                    className="aria-expanded:border-white aria-expanded:bg-[#ffffff1f]"
                    items={[
                      row.kind === "REQUEST"
                        ? { label: `Find another ${noun}`, onSelect: () => router.push(page.requests) }
                        : { label: `Open ${noun} pool`, onSelect: () => router.push(page.pool) },
                    ]}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
