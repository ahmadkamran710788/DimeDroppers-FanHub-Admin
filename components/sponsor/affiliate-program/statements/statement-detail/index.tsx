"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { routes } from "@/utils/routes";
import { formatInstantDate } from "@/utils/helper";
import { periodLabel } from "@/utils/time-zone";
import Loader from "@/components/common/loader";
import StatCard from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import LoadProblem from "@/components/sponsor/load-problem";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import InvoiceSummary from "@/components/sponsor/affiliate-program/invoice-summary";
import StatementEntries from "@/components/sponsor/affiliate-program/statements/statement-entries";
import { entriesLabel, STATEMENT_TONE, STAT_TINTS } from "@/components/sponsor/affiliate-program/data";
import { LABEL, PANEL } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantStatementDetail } from "@/utils/types/affiliate-program";

interface StatementDetailProps {
  statementId: string;
}

// One statement (a month, or less when it reached $100 and was charged early): its totals, the invoice issued for
// it with Try again, the commission per organization and every entry (FANHUB_MERCHANT_STATEMENTS_FRONTEND.md
// §4.3–4.4). The organization's share is never shown to the merchant.
export default function StatementDetail({ statementId }: StatementDetailProps) {
  const router = useRouter();
  const detail = useAffiliateGet<MerchantStatementDetail>(routes.api.merchantStatement(statementId));
  const statement = detail.view;
  const { reload } = detail;

  const back = (
    <Link
      href={routes.ui.sponsor.affiliateStatements}
      className="self-start inline-flex items-center gap-1.5 text-sm text-[#c9b8ff] hover:text-white"
    >
      <ArrowLeft className="size-4" /> All statements
    </Link>
  );

  if (detail.loading) return <Loader />;
  if (!statement)
    return (
      <div className="flex flex-col gap-4">
        {back}
        <LoadProblem message={`Couldn't load the statement: ${detail.error}`} onRetry={detail.reload} />
      </div>
    );

  const currency = statement.currency.toUpperCase();
  const note =
    statement.status === "OPEN"
      ? "Still collecting entries. It closes at month end, or as soon as it reaches $100.00."
      : statement.status === "IN_REVIEW" && statement.reviewEndsAt
        ? `The month has ended. Check it by ${formatInstantDate(statement.reviewEndsAt)}; it's final after that.`
        : statement.finalizedAt
          ? `Final since ${formatInstantDate(statement.finalizedAt)}. Anything new goes on the next statement.`
          : null;

  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display font-black uppercase text-[26px] lg:text-[34px] leading-tight">
          {periodLabel(statement.periodStart, statement.periodEnd)}
        </h3>
        <StatusBadge label={statement.statusLabel} tone={STATEMENT_TONE[statement.status]} className="text-sm" />
      </div>
      {note && <p className="text-[15px] text-[#bdbdbd] -mt-3">{note}</p>}

      <StatGrid className="gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Commission" value={formatCents(statement.grossCents, currency)} tint={STAT_TINTS[0]} caption="on credited purchases" />
        <StatCard label="Reversals" value={formatCents(statement.reversalsCents, currency)} tint={STAT_TINTS[3]} caption="returns and corrections" />
        <StatCard label="Commission owed" value={formatCents(statement.netCents, currency)} tint={STAT_TINTS[2]} caption="net of reversals" />
        <StatCard label="Entries" value={String(statement.entryCount)} tint={STAT_TINTS[1]} caption="approvals and reversals" />
      </StatGrid>

      {statement.invoice && (
        <div className="flex flex-col gap-2">
          <p className={LABEL}>Invoice</p>
          <InvoiceSummary
            invoice={statement.invoice}
            showPeriod={false}
            onRetried={reload}
            onNeedsMethod={() => router.push(routes.ui.sponsor.affiliateBilling)}
          />
        </div>
      )}

      <section aria-label="By organization" className={PANEL}>
        <p className={LABEL}>By organization</p>
        {statement.bySchool.length === 0 ? (
          <p className="text-sm text-[#a8a8a8]">No entries yet.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {statement.bySchool.map((row) => (
              <li
                key={row.school.id}
                className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] border border-[#262626] bg-[#0b0b0b] text-sm"
              >
                <span className="font-semibold">{row.school.name ?? "Organization"}</span>
                <span className="text-[#bdbdbd]">
                  {entriesLabel(row.entryCount)}
                  {row.reversalsCents ? ` · ${formatCents(row.reversalsCents, currency)} reversed` : ""} ·{" "}
                  <span className="font-semibold text-white">{formatCents(row.netCents, currency)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <StatementEntries statementId={statement.id} />
      </section>
    </div>
  );
}
