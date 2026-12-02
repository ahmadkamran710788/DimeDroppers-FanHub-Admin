"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import FilterChips from "@/components/common/filter-chips";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import LoadProblem from "@/components/sponsor/load-problem";
import { HINT, HINT_LINK } from "@/components/sponsor/styles";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import StoreRow from "@/components/sponsor/affiliate-program/stores/store-row";
import { EMPTY, PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantLocation, MerchantLocationList } from "@/utils/types/affiliate-program";

const PAGE_SIZE = 25;
type StoreFilter = "all" | "active" | "inactive";
const FILTERS: { value: StoreFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Taking part" },
  { value: "inactive", label: "Off" },
];

// Stores tab: the sponsor's locations with their Affiliate Program switch and time zone
// (FANHUB_MERCHANT_PROGRAM_FRONTEND.md §3.6–3.7). Locations are added and edited on the Sponsor Profile.
export default function AffiliateStores() {
  const { overview, setOverview, readOnly } = useAffiliateProgram();
  const [filter, setFilter] = useState<StoreFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useDebouncedValue(search.trim());
  const list = useAffiliateGet<MerchantLocationList>(routes.api.merchantLocations, {
    page,
    limit: PAGE_SIZE,
    status: filter,
    search: query || undefined,
  });
  // Rows being saved (by location id).
  const [busy, setBusy] = useState<Set<string>>(new Set());

  async function update(location: MerchantLocation, body: { isActive?: boolean; timezone?: string | null }) {
    setBusy((prev) => new Set(prev).add(location.id));
    const r = await sponsorRequest<MerchantLocation>("PATCH", routes.api.merchantLocation(location.id), { body });
    setBusy((prev) => {
      const next = new Set(prev);
      next.delete(location.id);
      return next;
    });
    if (!r.view) {
      toast.error(r.message ?? "Couldn't save the store, please try again.");
      if (r.status === 404) list.reload();
      return;
    }
    const saved = r.view;
    const name = saved.name || "The store";
    toast.success(
      body.isActive === undefined
        ? `${name}'s time zone saved`
        : saved.isActive
          ? `${name} now takes part`
          : `${name} no longer takes part`
    );
    // The switch changes the counts (on the list and the Overview), and can move the row out of the filter.
    if (body.isActive !== undefined && overview) {
      const delta = saved.isActive === location.isActive ? 0 : saved.isActive ? 1 : -1;
      setOverview({
        ...overview,
        locationCounts: { ...overview.locationCounts, active: overview.locationCounts.active + delta },
      });
      list.reload();
    } else {
      list.setView((view) => ({
        ...view,
        items: view.items.map((item) => (item.id === saved.id ? saved : item)),
      }));
    }
  }

  const view = list.view;
  const counts = view?.counts ?? overview?.locationCounts;

  return (
    <section aria-label="Stores" className={PANEL}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className={PANEL_TITLE}>Stores</h3>
          <p className="mt-1 text-[15px] text-[#bdbdbd]">
            {counts ? `${counts.active} of ${counts.total} stores take part. ` : ""}
            Only stores that take part can be on an offer and get its QR code.
          </p>
          <p className={cn(HINT, "mt-1")}>
            Add or edit stores on your{" "}
            <Link href={routes.ui.sponsor.profile} className={HINT_LINK}>
              Sponsor Profile
            </Link>
            . Deleting a store there also removes it from the Affiliate Program.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <FilterChips
          variant="pill"
          ariaLabel="Filter stores"
          options={FILTERS}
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
          placeholder="Search name, address, city, state or ZIP"
          aria-label="Search stores"
          className="flex-1 min-w-[220px] max-w-[420px]"
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load your stores: ${list.error}`} onRetry={list.reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>
          {query || filter !== "all" ? "No stores match this view." : "You have no stores yet. Add one on your Sponsor Profile."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((location) => (
            <StoreRow
              key={location.id}
              location={location}
              busy={busy.has(location.id)}
              readOnly={readOnly}
              onToggle={(isActive) => update(location, { isActive })}
              onTimezone={(timezone) => update(location, { timezone })}
            />
          ))}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}
    </section>
  );
}
