"use client";

import { useState } from "react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { formatInstantDate } from "@/utils/helper";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import LoadProblem from "@/components/sponsor/load-problem";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import { percentOf } from "@/components/sponsor/affiliate-program/data";
import { EMPTY, LABEL } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantLedgerEntry, Paged } from "@/utils/types/affiliate-program";

const PAGE_SIZE = 50;
const GRID = "grid grid-cols-[0.9fr_1fr_1.4fr_1.2fr_1.2fr_0.9fr_0.9fr] gap-3 items-center @max-[900px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1fr)] @max-[800px]:gap-x-0";
const COLUMNS = ["DATE", "PURCHASED", "OFFER", "ORGANIZATION", "TYPE", "PURCHASE", "COMMISSION"];

interface StatementEntriesProps {
  statementId: string;
}

// A statement's entries, oldest first: each commission recorded on a credited purchase and each reversal (a refund
// the card network reported), with the purchase it belongs to. Receipts can no longer be opened: since 9 Dec 2026
// purchases come from linked cards and the receipt routes answer 410.
export default function StatementEntries({ statementId }: StatementEntriesProps) {
  const [page, setPage] = useState(1);
  const list = useAffiliateGet<Paged<MerchantLedgerEntry>>(routes.api.merchantStatementEntries(statementId), {
    page,
    limit: PAGE_SIZE,
  });
  const view = list.view;

  return (
    <div className="flex flex-col gap-3">
      <p className={LABEL}>Entries</p>
      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load the entries: ${list.error}`} onRetry={list.reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>No entries.</p>
      ) : (
        <div className="overflow-x-auto" data-stack="wide">
          <div className="flex flex-col gap-1.5" data-table>
            <div data-head className={cn(GRID, "px-3 text-xs font-bold tracking-[1px] text-[#a8a8a8]")}>
              {COLUMNS.map((column) => (
                <span key={column} className={cn((column === "PURCHASE" || column === "COMMISSION") && "text-right")}>
                  {column}
                </span>
              ))}
            </div>
            {view.items.map((entry) => {
              const reversal = entry.type === "COMMISSION_REVERSED";
              return (
                <div key={entry.id} data-row className={cn(GRID, "px-3 py-2.5 rounded-[10px] border border-[#262626] bg-[#0b0b0b] text-sm")}>
                  <span data-label="Date">{formatInstantDate(entry.occurredAt)}</span>
                  <span data-label="Purchased">{formatInstantDate(entry.receipt.purchaseAt)}</span>
                  <span data-main className="truncate @max-[800px]:font-semibold">{entry.receipt.offer.title}</span>
                  <span data-label="Organization" data-wide className="truncate">{entry.receipt.school.name ?? "—"}</span>
                  <span data-label="Type" data-wide className="min-w-0">
                    <span className="block">{entry.typeLabel}</span>
                    {entry.reasonLabel && <span className="block text-xs text-[#a8a8a8]">{entry.reasonLabel}</span>}
                  </span>
                  <span data-label="Purchase" className="text-right">{formatCents(entry.eligibleCents)}</span>
                  <span data-label="Commission" className={cn("text-right font-semibold", reversal && "text-[#ff9a9a]")}>
                    {formatCents(entry.grossCents)}
                    <span className="block text-xs font-normal text-[#a8a8a8]">at {percentOf(entry.commissionRateBps)}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}
    </div>
  );
}
