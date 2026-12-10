"use client";

import { useState } from "react";
import Link from "next/link";
import { routes } from "@/utils/routes";
import { formatInstantDate } from "@/utils/helper";
import { periodLabel } from "@/utils/time-zone";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import Select from "@/components/common/select";
import LoadProblem from "@/components/sponsor/load-problem";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { entriesLabel, STATEMENT_TONE } from "@/components/sponsor/affiliate-program/data";
import { EMPTY, PANEL, PANEL_TITLE, SELECT } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantStatement, Paged } from "@/utils/types/affiliate-program";

const PAGE_SIZE = 12;
const STATUS_OPTIONS = [
  { value: "all", label: "All statements" },
  { value: "open", label: "Running" },
  { value: "in_review", label: "Ready to check" },
  { value: "finalized", label: "Final" },
  { value: "invoiced", label: "Invoiced" },
  { value: "partially_paid", label: "Partly paid" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Payment overdue" },
];

// Statements tab: the commission owed, newest first (FANHUB_MERCHANT_STATEMENTS_FRONTEND.md §4). A statement
// collects entries while it's running, can be checked for 3 days after the month ends, then is final and invoiced;
// one that reaches $100 is closed and final at once and a new one starts (FANHUB_MERCHANT_BILLING_FRONTEND.md §0),
// so it covers less than a month and shows its days instead of the month.
export default function AffiliateStatements() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const list = useAffiliateGet<Paged<MerchantStatement>>(routes.api.merchantStatements, {
    status,
    page,
    limit: PAGE_SIZE,
  });
  const view = list.view;

  return (
    <section aria-label="Statements" className={PANEL}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className={PANEL_TITLE}>Statements</h3>
          <p className="mt-1 text-[15px] text-[#bdbdbd]">
            The commission owed on credited card purchases, less refunds reported by the card network. A statement
            closes at month end, or as soon as it reaches $100.00, and is then charged. A month with no credited
            purchases has no statement.
          </p>
        </div>
        <Select
          label="Status"
          name="statements-status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={STATUS_OPTIONS}
          variant="dark"
          className="w-[220px]"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load the statements: ${list.error}`} onRetry={list.reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>{status === "all" ? "No statements yet." : "No statements in this view."}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((statement) => (
            <Link
              key={statement.id}
              href={routes.ui.sponsor.affiliateStatement(statement.id)}
              className="flex flex-wrap items-center gap-4 px-4 py-3.5 rounded-[12px] border border-[#262626] bg-[#0b0b0b] hover:border-[#3a3a3a] transition-colors"
            >
              <div className="flex-[1_1_240px] min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[17px] font-bold">{periodLabel(statement.periodStart, statement.periodEnd)}</span>
                  <StatusBadge label={statement.statusLabel} tone={STATEMENT_TONE[statement.status]} />
                </div>
                <p className="text-sm text-[#a8a8a8]">
                  {entriesLabel(statement.entryCount)}
                  {statement.reversalsCents ? ` · ${formatCents(statement.reversalsCents)} reversed` : ""}
                  {statement.status === "IN_REVIEW" && statement.reviewEndsAt
                    ? ` · check by ${formatInstantDate(statement.reviewEndsAt)}`
                    : ""}
                </p>
              </div>
              <div className="text-right">
                <div className="font-display font-extrabold text-[24px] leading-none">
                  {formatCents(statement.netCents, statement.currency.toUpperCase())}
                </div>
                <div className="text-xs text-[#a8a8a8]">commission owed</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}
    </section>
  );
}
