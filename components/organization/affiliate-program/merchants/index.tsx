"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { formatInstantDate, plural } from "@/utils/helper";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import Button from "@/components/common/button";
import FilterChips from "@/components/common/filter-chips";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import LoadProblem from "@/components/sponsor/load-problem";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import LogoMark from "@/components/sponsor/affiliate-program/logo-mark";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import ReasonConfirm from "@/components/sponsor/affiliate-program/organizations/reason-confirm";
import { ASSOCIATION_TONE, daysUntil } from "@/components/sponsor/affiliate-program/data";
import {
  EMPTY,
  PANEL,
  SMALL_DANGER,
  SMALL_OUTLINE,
  SMALL_PRIMARY,
} from "@/components/sponsor/affiliate-program/styles";
import { MERCHANT_FILTERS, type MerchantFilter } from "@/components/organization/affiliate-program/data";
import type { CountedPage, MerchantAssociationStatus, SchoolMerchantRow } from "@/utils/types/affiliate-program";

const PAGE_SIZE = 25;

type Pending = { row: SchoolMerchantRow; action: "decline" | "remove" };

interface OrgMerchantsProps {
  // A decision changed the counts on the overview (waiting, active).
  onChanged: () => void;
}

// Merchants tab: the merchants linked to the organization by status, with Approve / Decline for waiting
// requests and Remove for open links (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.7–2.8).
export default function OrgMerchants({ onChanged }: OrgMerchantsProps) {
  const [filter, setFilter] = useState<MerchantFilter>("PENDING_APPROVAL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useDebouncedValue(search.trim());
  const list = useAffiliateGet<CountedPage<SchoolMerchantRow, MerchantAssociationStatus>>(routes.api.orgMerchants, {
    page,
    limit: PAGE_SIZE,
    status: filter === "all" ? undefined : filter.toLowerCase(),
    search: query || undefined,
  });
  const { reload } = list;
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const counts = list.view?.counts ?? {};
  const total = Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0);
  const options = MERCHANT_FILTERS.map((f) => ({
    value: f.value,
    label: `${f.label} · ${f.value === "all" ? total : counts[f.value] ?? 0}`,
  }));

  async function decide(row: SchoolMerchantRow, action: "approve" | "decline" | "remove", reason?: string | null) {
    setBusyId(row.id);
    const r = await sponsorRequest<SchoolMerchantRow>("POST", routes.api.orgMerchantAction(row.id, action), {
      body: action === "approve" ? undefined : reason ? { reason } : {},
    });
    setBusyId(null);
    if (!r.view) {
      toast.error(r.message ?? "Couldn't save, please try again.");
      if (r.status === 409 || r.status === 404) reload();
      return false;
    }
    const name = row.merchant.brandName;
    toast.success(action === "approve" ? `${name} approved` : action === "decline" ? `${name} declined` : `${name} removed`);
    reload();
    onChanged();
    return true;
  }

  const view = list.view;
  return (
    <section aria-label="Merchants" className={PANEL}>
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
          className="flex-1 min-w-[200px] max-w-[360px]"
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load the merchants: ${list.error}`} onRetry={reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>
          {filter === "PENDING_APPROVAL" ? "No merchants are waiting for your answer." : "No merchants in this view."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((row) => {
            const m = row.merchant;
            const waiting = row.status === "PENDING_APPROVAL";
            const open = waiting || row.status === "ACTIVE" || row.status === "SUSPENDED";
            const busy = busyId === row.id;
            return (
              <div
                key={row.id}
                className={cn(
                  "flex flex-wrap items-center gap-3.5 px-4 py-3 rounded-[12px] border border-[#262626] bg-[#0b0b0b]",
                  row.status === "SUSPENDED" && "opacity-70"
                )}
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
                    Asked {formatInstantDate(row.requestedAt)}
                    {waiting && row.expiresAt ? ` · expires in ${plural(daysUntil(row.expiresAt), "day")}` : ""}
                  </div>
                  {m.categoryBlocked && open && (
                    <p className="text-sm text-[#ffc999]">
                      In a category you now block. Remove this merchant if it should no longer reach your fans.
                    </p>
                  )}
                  {row.declineReason && <p className="text-sm text-[#bdbdbd]">Decline reason: {row.declineReason}</p>}
                  {row.removedReason && <p className="text-sm text-[#bdbdbd]">Removal reason: {row.removedReason}</p>}
                </div>
                <StatusBadge label={row.statusLabel} tone={ASSOCIATION_TONE[row.status]} />
                <div className="flex flex-wrap gap-2">
                  {waiting && (
                    <>
                      <Button
                        label={busy ? "Saving…" : "Approve"}
                        onClick={() => decide(row, "approve")}
                        disabled={busy}
                        className={SMALL_PRIMARY}
                      />
                      <Button
                        label="Decline"
                        onClick={() => setPending({ row, action: "decline" })}
                        disabled={busy}
                        className={SMALL_OUTLINE}
                      />
                    </>
                  )}
                  {open && (
                    <Button
                      label="Remove"
                      onClick={() => setPending({ row, action: "remove" })}
                      disabled={busy}
                      className={SMALL_DANGER}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}

      <ReasonConfirm
        isOpen={pending !== null}
        onClose={() => setPending(null)}
        title={pending?.action === "decline" ? "Decline merchant" : "Remove merchant"}
        message={
          pending?.action === "decline"
            ? `Decline ${pending.row.merchant.brandName}? It can ask again later. The merchant sees your reason.`
            : `Remove ${pending?.row.merchant.brandName ?? "this merchant"}? Its offers stop reaching your fans.`
        }
        confirmLabel={pending?.action === "decline" ? "Decline" : "Remove"}
        busyLabel="Saving…"
        onConfirm={(reason) => (pending ? decide(pending.row, pending.action, reason) : Promise.resolve(false))}
      />
    </section>
  );
}
