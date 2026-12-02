"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import FilterChipMenu from "@/components/common/filter-chip-menu";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import LoadProblem from "@/components/sponsor/load-problem";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import OrgResult from "@/components/sponsor/affiliate-program/org-result";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { EMPTY, PANEL, PANEL_TITLE, SMALL_PRIMARY } from "@/components/sponsor/affiliate-program/styles";
import SearchFilters from "@/components/sponsor/affiliate-program/organizations/find-organizations/search-filters";
import {
  areaOf,
  defaultSearch,
  searchParams,
  searchableStores,
  searchesNearby,
  type AffiliateOrgSearch,
} from "@/components/sponsor/affiliate-program/organizations/find-organizations/data";
import type {
  MerchantLocationList,
  MerchantOrganizationRow,
  MerchantOrgFilters,
  OrgSearchItem,
  OrgSearchPage,
  OrgSearchSort,
} from "@/utils/types/affiliate-program";

interface FindOrganizationsProps {
  // Goes up when My organizations removed one, so its Added badge goes.
  refreshKey: number;
  // An organization was added, so My organizations loads again.
  onChanged: () => void;
}

// Every Fan Hub organization, searched like the sponsor's Find Organizations: by name, type, around the
// merchant's stores or a place, sport and gender; Add puts it in My organizations at once, with no approval
// (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.2–2.4).
export default function FindOrganizations({ refreshKey, onChanged }: FindOrganizationsProps) {
  const { readOnly } = useAffiliateProgram();
  const filtersGet = useAffiliateGet<MerchantOrgFilters>(routes.api.merchantOrganizationFilters);
  const storesGet = useAffiliateGet<MerchantLocationList>(routes.api.merchantLocations, {
    status: "active",
    page: 1,
    limit: 100,
  });
  const filters = filtersGet.view ?? null;
  // null while loading; a failed load searches anywhere.
  const stores = storesGet.loading ? null : searchableStores(storesGet.view?.items ?? []);

  // The search shown: the merchant's last one, or the first (around every store) once the stores and the
  // filters have loaded.
  const [applied, setApplied] = useState<AffiliateOrgSearch | null>(null);
  const search = applied ?? (stores && !filtersGet.loading ? defaultSearch(stores.length, filters) : null);
  // null: the API's order (Nearest with a radius, else Name).
  const [sort, setSort] = useState<OrgSearchSort | null>(null);
  const [page, setPage] = useState(1);
  const list = useAffiliateGet<OrgSearchPage>(
    search ? routes.api.merchantOrganizations : null,
    search ? searchParams(search, sort, page) : undefined
  );
  const { reload, setView } = list;
  const [adding, setAdding] = useState<string | null>(null);

  useEffect(() => {
    if (refreshKey > 0) reload();
  }, [refreshKey, reload]);

  function runSearch(next: AffiliateOrgSearch) {
    setApplied(next);
    setPage(1);
    // The picked sort stays; Nearest only applies with a radius.
    if (!searchesNearby(next) && sort === "NEAREST") setSort(null);
  }

  async function add(item: OrgSearchItem) {
    setAdding(item.schoolId);
    const r = await sponsorRequest<MerchantOrganizationRow>("POST", routes.api.merchantAssociations, {
      body: { schoolId: item.schoolId },
    });
    setAdding(null);
    const link = r.view;
    if (!link) {
      toast.error(r.message ?? "Couldn't add the organization, please try again.");
      return;
    }
    toast.success(`${item.name ?? "The organization"} added`);
    setView((v) => ({
      ...v,
      items: v.items.map((i) =>
        i.schoolId === item.schoolId
          ? {
              ...i,
              added: link.status === "ACTIVE",
              link: { associationId: link.id, status: link.status, statusLabel: link.statusLabel },
            }
          : i
      ),
    }));
    onChanged();
  }

  const view = list.view;
  const sorts = (filters?.sorts ?? []).filter((s) => (search && searchesNearby(search)) || s.code !== "NEAREST");
  const shownSort = view?.sort ?? sort;
  const sortLabel = filters?.sorts.find((s) => s.code === shownSort)?.label ?? shownSort ?? "";

  return (
    <section aria-label="Find organizations" className={PANEL}>
      <div>
        <h3 className={PANEL_TITLE}>Find organizations</h3>
        <p className="mt-1 text-[15px] text-[#bdbdbd]">
          Any school, club team, league or tournament on Fan Hub. Adding one links it at once, with no approval. You
          can also find and add organizations straight from an offer.
        </p>
      </div>

      <SearchFilters
        filters={filters}
        stores={stores}
        onSearch={runSearch}
        searching={list.loading && page === 1}
      />

      {search && (
        <div className="flex flex-col gap-3 border-t border-[#262626] pt-4">
          <div className="flex justify-between items-center gap-3 flex-wrap">
            <p className="text-[15px] text-[#e5e5e5]">
              {view
                ? `${view.pagination.total.toLocaleString("en-US")} ${view.pagination.total === 1 ? "organization" : "organizations"} ${areaOf(search, view)}`
                : "Organizations"}
            </p>
            {sorts.length > 0 && (
              <FilterChipMenu
                label={sortLabel ? `Sort: ${sortLabel}` : "Sort"}
                ariaLabel="Sort"
                items={sorts.map((s) => ({
                  label: s.label,
                  onSelect: () => {
                    setSort(s.code as OrgSearchSort);
                    setPage(1);
                  },
                }))}
              />
            )}
          </div>

          {list.loading ? (
            <Loader />
          ) : !view ? (
            // A 400 is about the filters (an unknown place, a store without a map pin): say so, no retry.
            list.status === 400 ? (
              <p className={EMPTY}>{list.error}</p>
            ) : (
              <LoadProblem message={`Couldn't load the organizations: ${list.error}`} onRetry={reload} />
            )
          ) : view.items.length === 0 ? (
            <p className={EMPTY}>No organizations match these filters. Try a wider radius or clear some filters.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {view.items.map((item) => (
                <OrgResult key={item.schoolId} item={item}>
                  {item.added ? (
                    <StatusBadge label="Added" tone="green" />
                  ) : (
                    !readOnly && (
                      <Button
                        label={adding === item.schoolId ? "Adding…" : "Add"}
                        onClick={() => add(item)}
                        disabled={adding !== null}
                        className={SMALL_PRIMARY}
                      />
                    )
                  )}
                </OrgResult>
              ))}
            </div>
          )}

          {view && view.pagination.totalPages > 1 && (
            <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
          )}
        </div>
      )}
    </section>
  );
}
