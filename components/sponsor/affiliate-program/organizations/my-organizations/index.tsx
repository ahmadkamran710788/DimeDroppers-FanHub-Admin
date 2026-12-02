"use client";

import { useEffect, useState } from "react";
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
import { useAffiliateProgram } from "@/context/affiliate-program";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import LogoMark from "@/components/sponsor/affiliate-program/logo-mark";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import ReasonConfirm from "@/components/sponsor/affiliate-program/organizations/reason-confirm";
import { ASSOCIATION_TONE, daysUntil } from "@/components/sponsor/affiliate-program/data";
import { EMPTY, PANEL, PANEL_TITLE, SMALL_DANGER } from "@/components/sponsor/affiliate-program/styles";
import type {
  CountedPage,
  MerchantAssociationStatus,
  MerchantOrganizationRow,
} from "@/utils/types/affiliate-program";

const PAGE_SIZE = 25;
type LinkFilter = "all" | MerchantAssociationStatus;
const FILTERS: { value: LinkFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "PENDING_APPROVAL", label: "Waiting" },
  { value: "SUSPENDED", label: "Paused" },
  { value: "DECLINED", label: "Declined" },
  { value: "EXPIRED", label: "Expired" },
  { value: "REMOVED", label: "Removed" },
];

interface MyOrganizationsProps {
  // Goes up when the directory added or asked for an organization, so this list loads again.
  refreshKey: number;
  // A link was ended here, so the directory loads again.
  onChanged: () => void;
}

// The merchant's organization links with their status (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §3.3–3.4).
export default function MyOrganizations({ refreshKey, onChanged }: MyOrganizationsProps) {
  const { readOnly } = useAffiliateProgram();
  const [filter, setFilter] = useState<LinkFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useDebouncedValue(search.trim());
  const list = useAffiliateGet<CountedPage<MerchantOrganizationRow, MerchantAssociationStatus>>(
    routes.api.merchantAssociations,
    { page, limit: PAGE_SIZE, status: filter === "all" ? undefined : filter.toLowerCase(), search: query || undefined }
  );
  const [ending, setEnding] = useState<MerchantOrganizationRow | null>(null);
  const { reload } = list;

  useEffect(() => {
    if (refreshKey > 0) reload();
  }, [refreshKey, reload]);

  const counts = list.view?.counts ?? {};
  const total = Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0);
  const options = FILTERS.map((f) => ({
    value: f.value,
    label: `${f.label} · ${f.value === "all" ? total : counts[f.value] ?? 0}`,
  }));

  async function end(link: MerchantOrganizationRow, reason: string | null) {
    const r = await sponsorRequest<MerchantOrganizationRow>("POST", routes.api.merchantAssociationRemove(link.id), {
      body: reason ? { reason } : {},
    });
    if (!r.view) {
      toast.error(r.message ?? "Couldn't end the link, please try again.");
      if (r.status === 409 || r.status === 404) reload();
      return false;
    }
    toast.success(
      link.status === "PENDING_APPROVAL"
        ? `Request to ${link.organization.name ?? "the organization"} withdrawn`
        : `${link.organization.name ?? "The organization"} removed`
    );
    reload();
    onChanged();
    return true;
  }

  const view = list.view;
  return (
    <section aria-label="My organizations" className={PANEL}>
      <div>
        <h3 className={PANEL_TITLE}>My organizations</h3>
        <p className="mt-1 text-[15px] text-[#bdbdbd]">
          Fans of your active organizations can use the offers you put them on.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <FilterChips
          variant="pill"
          ariaLabel="Filter organizations by status"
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
          placeholder="Search organizations"
          aria-label="Search my organizations"
          className="flex-1 min-w-[200px] max-w-[360px]"
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load your organizations: ${list.error}`} onRetry={reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>
          {total === 0 ? "No organizations yet. Find one near your stores below." : "No organizations in this view."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((link) => {
            const org = link.organization;
            const closed = ["DECLINED", "EXPIRED", "REMOVED"].includes(link.status);
            return (
              <div
                key={link.id}
                className={cn(
                  "flex flex-wrap items-center gap-3.5 px-4 py-3 rounded-[12px] border border-[#262626] bg-[#0b0b0b]",
                  link.status === "SUSPENDED" && "opacity-70"
                )}
              >
                <LogoMark logoUrl={org.logoUrl} name={org.name} />
                <div className="flex-[1_1_240px] min-w-0">
                  <div className="text-[16px] font-semibold">{org.name ?? "Organization"}</div>
                  <div className="text-sm text-[#a8a8a8]">
                    {[org.city, org.state].filter(Boolean).join(", ") || "—"}
                    {link.status === "PENDING_APPROVAL" && link.expiresAt
                      ? ` · request expires in ${plural(daysUntil(link.expiresAt), "day")}`
                      : ` · since ${formatInstantDate(link.decidedAt ?? link.requestedAt)}`}
                  </div>
                  {link.declineReason && (
                    <p className="text-sm text-[#ffb4b4]">Reason: {link.declineReason}</p>
                  )}
                  {link.status === "REMOVED" && link.removedReason && (
                    <p className="text-sm text-[#bdbdbd]">Reason: {link.removedReason}</p>
                  )}
                </div>
                <StatusBadge label={link.statusLabel} tone={ASSOCIATION_TONE[link.status]} />
                {!closed && !readOnly && (
                  <Button
                    label={link.status === "PENDING_APPROVAL" ? "Withdraw" : "Remove"}
                    onClick={() => setEnding(link)}
                    className={SMALL_DANGER}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}

      <ReasonConfirm
        isOpen={ending !== null}
        onClose={() => setEnding(null)}
        title={ending?.status === "PENDING_APPROVAL" ? "Withdraw request" : "Remove organization"}
        message={
          ending?.status === "PENDING_APPROVAL"
            ? `Withdraw your request to ${ending?.organization.name ?? "this organization"}?`
            : `Remove ${ending?.organization.name ?? "this organization"}? Its fans can no longer use your offers, and you can ask again later.`
        }
        confirmLabel={ending?.status === "PENDING_APPROVAL" ? "Withdraw" : "Remove"}
        busyLabel="Saving…"
        onConfirm={(reason) => (ending ? end(ending, reason) : Promise.resolve(false))}
      />
    </section>
  );
}
