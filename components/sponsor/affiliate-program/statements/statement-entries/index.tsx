"use client";

import { useState } from "react";
import Link from "next/link";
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
const GRID = "grid grid-cols-[0.9fr_1fr_1.4fr_1.2fr_1.2fr_0.9fr_0.9fr] gap-3 items-center";
const COLUMNS = ["DATE", "RECEIPT", "OFFER", "ORGANIZATION", "TYPE", "PURCHASE", "COMMISSION"];

interface StatementEntriesProps {
  statementId: string;
}

// A statement's entries, oldest first: each commission recorded on approval and each reversal, with the receipt
// it belongs to (opens on the Receipts tab).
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
        <div className="overflow-x-auto">
          <div className="min-w-[900px] flex flex-col gap-1.5">
            <div className={cn(GRID, "px-3 text-xs font-bold tracking-[1px] text-[#a8a8a8]")}>
              {COLUMNS.map((column) => (
                <span key={column} className={cn((column === "PURCHASE" || column === "COMMISSION") && "text-right")}>
                  {column}
                </span>
              ))}
            </div>
            {view.items.map((entry) => {
              const reversal = entry.type === "COMMISSION_REVERSED";
              return (
                <div key={entry.id} className={cn(GRID, "px-3 py-2.5 rounded-[10px] border border-[#262626] bg-[#0b0b0b] text-sm")}>
                  <span>{formatInstantDate(entry.occurredAt)}</span>
                  <Link
                    href={routes.ui.sponsor.affiliateReceipt(entry.receipt.id)}
                    className="text-[#c9b8ff] underline hover:text-white truncate"
                  >
                    {entry.receipt.receiptNumber ?? "Open receipt"}
                  </Link>
                  <span className="truncate">{entry.receipt.offer.title}</span>
                  <span className="truncate">{entry.receipt.school.name ?? "—"}</span>
                  <span className="min-w-0">
                    <span className="block">{entry.typeLabel}</span>
                    {entry.reasonLabel && <span className="block text-xs text-[#a8a8a8]">{entry.reasonLabel}</span>}
                  </span>
                  <span className="text-right">{formatCents(entry.eligibleCents)}</span>
                  <span className={cn("text-right font-semibold", reversal && "text-[#ff9a9a]")}>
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
