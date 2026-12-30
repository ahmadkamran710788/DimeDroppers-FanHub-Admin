"use client";

import { useState } from "react";
import { routes } from "@/utils/routes";
import { formatInstantDate } from "@/utils/helper";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import FilterChips from "@/components/common/filter-chips";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import LoadProblem from "@/components/sponsor/load-problem";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import LogoMark from "@/components/sponsor/affiliate-program/logo-mark";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { ASSOCIATION_TONE } from "@/components/sponsor/affiliate-program/data";
import { EMPTY, PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import { MERCHANT_FILTERS, type MerchantFilter } from "@/components/organization/affiliate-program/data";
import type { CountedPage, MerchantAssociationStatus, SchoolMerchantRow } from "@/utils/types/affiliate-program";

const PAGE_SIZE = 25;

// The merchants that put the organization on their offers, by status and name. Read only: the merchant adds
// and removes the link (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §3.2).
export default function OrgMerchants() {
  const [filter, setFilter] = useState<MerchantFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useDebouncedValue(search.trim());
  const list = useAffiliateGet<CountedPage<SchoolMerchantRow, MerchantAssociationStatus>>(routes.api.orgMerchants, {
    page,
    limit: PAGE_SIZE,
    status: filter === "all" ? undefined : filter.toLowerCase(),
    search: query || undefined,
  });

  const counts = list.view?.counts ?? {};
  const total = Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0);
  const options = MERCHANT_FILTERS.map((f) => ({
    value: f.value,
    label: `${f.label} · ${f.value === "all" ? total : counts[f.value] ?? 0}`,
  }));

  const view = list.view;
  return (
    <section aria-label="Merchants" className={PANEL}>
      <h3 className={PANEL_TITLE}>Merchants</h3>
      <div className="flex flex-wrap items-center gap-3">
        <FilterChips
          variant="pill"
          ariaLabel="Filter merchants by status"
          options={options}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
        />
        <SearchInput
          variant="dark"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search merchants"
          aria-label="Search merchants"
          className="flex-1 min-w-[min(200px,100%)] max-w-[360px]"
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load the merchants: ${list.error}`} onRetry={list.reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>
          {total === 0 ? "No merchant has added your organization yet." : "No merchants in this view."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((row) => {
            const m = row.merchant;
            const removed = row.status === "REMOVED";
            return (
              <div
                key={row.id}
                className="flex flex-wrap items-center gap-3.5 px-4 py-3 rounded-[12px] border border-[#262626] bg-[#0b0b0b]"
              >
                <LogoMark logoUrl={m.logoUrl} name={m.brandName} />
                <div className="flex-[1_1_260px] min-w-0">
                  <div className="text-[16px] font-semibold">{m.brandName}</div>
                  <div className="text-sm text-[#a8a8a8] break-words">
                    {[m.legalName, m.categories.join(", ")].filter(Boolean).join(" · ")}
                  </div>
                  {m.website && (
                    <a
                      href={m.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[#c9b8ff] underline hover:text-white break-all"
                    >
                      {m.website}
                    </a>
                  )}
                  <div className="text-sm text-[#a8a8a8]">
                    {removed && row.removedAt
                      ? `Removed ${formatInstantDate(row.removedAt)}`
                      : `Added ${formatInstantDate(row.decidedAt ?? row.requestedAt)}`}
                  </div>
                  {row.removedReason && <p className="text-sm text-[#bdbdbd]">Reason: {row.removedReason}</p>}
                </div>
                <StatusBadge label={row.statusLabel} tone={ASSOCIATION_TONE[row.status]} />
              </div>
            );
          })}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}
    </section>
  );
}
