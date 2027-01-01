"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import FilterChipMenu from "@/components/common/filter-chip-menu";
import Loader from "@/components/common/loader";
import { ALL } from "@/components/common/multi-select";
import Pagination from "@/components/common/pagination";
import Select from "@/components/common/select";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import { CARD } from "@/components/sponsor/styles";
import EventList from "@/components/sponsor/find-organizations/event-list";
import OrgCard from "@/components/sponsor/find-organizations/org-card";
import PackagesPanel from "@/components/sponsor/find-organizations/packages-panel";
import SearchFilters from "@/components/sponsor/find-organizations/search-filters";
import { useSponsorStores } from "@/components/sponsor/find-organizations/use-sponsor-stores";
import { useTournamentEvents } from "@/components/sponsor/find-organizations/use-tournament-events";
import {
  DEFAULT_SORT,
  PAGE_SIZE,
  STAT_TINTS,
  budgetCentsOf,
  eventFiltersOf,
  searchesNearStores,
  type OrgSearch,
} from "@/components/sponsor/find-organizations/data";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { routes } from "@/utils/routes";
import type {
  SponsorOrganizationListItem,
  SponsorOrganizationSearch,
  SponsorSearchFilters,
  SponsorSearchSort,
} from "@/utils/types/sponsor-packages";

// The query for GET /organizations: chips as comma-separated codes, the budget in cents; NEAREST only
// near stores (else the default order).
function searchParams(search: OrgSearch, sort: SponsorSearchSort, page: number) {
  const name = search.name.trim();
  const budgetCents = budgetCentsOf(search);
  return {
    ...(name && { search: name }),
    ...(search.type && { organizationType: search.type }),
    ...eventFiltersOf(search),
    ...(search.sports.length && { sports: search.sports.join(",") }),
    ...(search.assetCategories.length && { assetCategories: search.assetCategories.join(",") }),
    ...(budgetCents && { budgetCents }),
    ...(search.season && { season: search.season }),
    sort: !searchesNearStores(search) && sort === "NEAREST" ? DEFAULT_SORT : sort,
    page,
    limit: PAGE_SIZE,
  };
}

// "all your locations", one store's name, or "3 of your locations": what the search shown was near.
function nearWhat(search: OrgSearch, v: SponsorOrganizationSearch) {
  const used = v.brandLocations ?? [];
  if (search.stores === ALL) return "all your locations";
  if (used.length === 1) return used[0].name || used[0].city || "your location";
  return `${used.length} of your locations`;
}

interface Results {
  key: string;
  items: SponsorOrganizationListItem[];
  total: number;
  totalPages: number;
  page: number;
  // Where the search that's shown looked: "within 25 mi of all your locations"; null = anywhere.
  area: string | null;
  // The radius the search used, sent again when activating for stores; null without stores.
  radiusMiles: number | null;
}

// Sponsor search: organizations by name or type, or near the brand's stores, that play the picked sports
// (GET /fanhub/sponsor-packages/organizations), and a panel with the selected one's packages.
export default function FindOrganizations() {
  const [filters, setFilters] = useState<SponsorSearchFilters | null>(null);
  const stores = useSponsorStores();
  // The last search run, its sort and the page shown. Nothing is searched until the sponsor presses Show
  // organizations, so the stats and the list stay hidden until then.
  const [search, setSearch] = useState<OrgSearch | null>(null);
  // The stores the search above was near: the Location filter's choices.
  const searchedStores =
    !search || !stores
      ? []
      : search.stores === ALL
        ? stores
        : stores.filter((s) => (search.stores as string[]).includes(s.id));
  // The store the sponsor picked in the results' Location filter; "" until they pick one.
  const [pickedStore, setPickedStore] = useState("");
  // The results' Location filter: one of the searched stores, the first by default ("" when there's only one
  // or none, so nothing to narrow). The backend does the narrowing (the search runs again for that store), so
  // it works across every page.
  const narrowTo =
    searchedStores.length > 1 ? (searchedStores.find((s) => s.id === pickedStore) ?? searchedStores[0]).id : "";
  const shown = useMemo<OrgSearch | null>(
    () => (search && narrowTo ? { ...search, stores: [narrowTo] } : search),
    [search, narrowTo]
  );
  const [sort, setSort] = useState<SponsorSearchSort>(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<Results | null>(null);
  const [selectedId, setSelectedId] = useState("");
  // Bumped after an activation, so the counts on the cards refresh.
  const [refreshes, setRefreshes] = useState(0);
  const listRef = useRef<HTMLElement>(null);

  // The chips, radius options and sorts, once.
  useEffect(() => {
    sponsorRequest<SponsorSearchFilters>("GET", routes.api.sponsorFilters).then((r) => {
      if (r.view) setFilters(r.view);
      else toast.error(r.message ?? "Couldn't load the search filters.");
    });
  }, []);

  const searchKey = `${JSON.stringify(shown)}|${sort}|${refreshes}`;
  const key = `${searchKey}|${page}`;
  useEffect(() => {
    if (!shown) return;
    let cancelled = false;
    sponsorRequest<SponsorOrganizationSearch>("GET", routes.api.sponsorOrganizations, {
      params: searchParams(shown, sort, page),
    }).then((r) => {
      if (cancelled) return;
      if (!r.view) {
        toast.error(r.message ?? "Couldn't load organizations.");
        // A failed search (e.g. a store just deleted) keeps the results already shown.
        setResults((prev) =>
          prev ? { ...prev, key } : { key, items: [], total: 0, totalPages: 0, page, area: null, radiusMiles: null }
        );
        return;
      }
      const v = r.view;
      setResults({
        key,
        items: v.items,
        total: v.pagination.total,
        totalPages: v.pagination.totalPages,
        page,
        area: v.radiusMiles !== null && v.brandLocations ? `within ${v.radiusMiles} mi of ${nearWhat(shown, v)}` : null,
        radiusMiles: v.radiusMiles,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [key, shown, sort, page]);

  // Before the first search there's nothing to wait for.
  const loading = !!shown && results?.key !== key;
  const items = results?.items ?? [];
  // The open organization, or the first result.
  const selected = items.find((o) => o.id === selectedId) ?? items[0];
  // A selected tournament's events (listed under its card) and the one whose packages the panel shows.
  const tournament = useTournamentEvents(selected, shown ? eventFiltersOf(shown) : undefined);

  function runSearch(next: OrgSearch) {
    setSearch(next);
    // A new search starts again on its first store.
    setPickedStore("");
    setPage(1);
    // The sort the sponsor picked stays; Nearest only applies near stores.
    if (!searchesNearStores(next) && sort === "NEAREST") setSort(DEFAULT_SORT);
  }

  // Another page replaces the list; back to its top so the new page isn't below the fold.
  function goToPage(next: number) {
    setPage(next);
    listRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  const from = (page - 1) * PAGE_SIZE + 1;
  const to = from + items.length - 1;

  const stats: Stat[] = [
    {
      label: "Matching organizations",
      value: String(results?.total ?? 0),
      tint: STAT_TINTS.organizations,
      caption: results ? (results.area ?? "anywhere") : "searching…",
    },
    {
      label: "Open packages",
      value: String(items.reduce((sum, o) => sum + o.packageCount, 0)),
      tint: STAT_TINTS.packages,
      caption: "in the organizations shown",
    },
    {
      label: "Physical assets",
      value: String(items.reduce((sum, o) => sum + o.physicalAssetCount, 0)),
      tint: STAT_TINTS.addOns,
      caption: "banners, signage and more",
    },
  ];

  const nearStores = !!search && searchesNearStores(search);
  const sorts = (filters?.sorts ?? []).filter((s) => nearStores || s.code !== "NEAREST");
  const sortLabel = filters?.sorts.find((s) => s.code === sort)?.label ?? sort;

  return (
    // Spacing and title sizes follow the admin pages, as on Fundable Needs.
    <div className="flex flex-col gap-10">
      <div className="flex flex-col">
        <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none">
          FIND SPONSORSHIPS
        </h2>
        <p className="text-base leading-[26px] text-[#e5e5e5]">
          Search for an organization by name or type, or find the ones near your brand locations, then narrow by
          budget, season, sport and gender to see the sponsorship packages they have open.
        </p>
      </div>

      <SearchFilters
        filters={filters}
        stores={stores}
        onSearch={runSearch}
        searched={!!search}
        searching={loading && page === 1}
      />

      {search && (
        <>
          <StatGrid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-10">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </StatGrid>
    
          <div className="flex flex-wrap gap-6 items-start">
            <section
              ref={listRef}
              aria-label="Organizations"
              className="flex-[1_1_400px] min-w-0 flex flex-col gap-[14px] scroll-mt-6"
            >
              <div className="flex justify-between items-center gap-3 flex-wrap">
                <h3 className="font-display font-black text-xl lg:text-[28px] uppercase leading-tight">Organizations</h3>
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Results for one of the searched stores, the first by default; the city tells same-named stores apart. */}
                  {searchedStores.length > 1 && (
                    <Select
                      label="Location"
                      name="results-location"
                      value={narrowTo}
                      onChange={(e) => {
                        setPickedStore(e.target.value);
                        setPage(1);
                      }}
                      options={searchedStores.map((s) => ({
                        label: s.area ? `${s.label} · ${s.area}` : s.label,
                        value: s.id,
                      }))}
                      variant="dark"
                      className="w-[260px] max-w-full"
                      labelClassName="sr-only"
                      selectClassName="h-12 rounded-[8px] px-3.5 text-sm"
                    />
                  )}
                  {sorts.length > 0 && (
                    <FilterChipMenu
                      label={`Sort: ${sortLabel}`}
                      ariaLabel="Sort"
                      items={sorts.map((s) => ({
                        label: s.label,
                        onSelect: () => {
                          setSort(s.code as SponsorSearchSort);
                          setPage(1);
                        },
                      }))}
                    />
                  )}
                </div>
              </div>
              {loading ? (
                <Loader />
              ) : items.length ? (
                <>
                  {items.map((org) => (
                    <Fragment key={org.id}>
                      <OrgCard
                        org={org}
                        selected={org.id === selected?.id}
                        onSelect={() => setSelectedId(org.id)}
                        // The selected tournament's loaded list, so its card counts what the list shows.
                        openEvents={
                          org.id === selected?.id && !tournament.loading && !tournament.error
                            ? tournament.events.length
                            : undefined
                        }
                      />
                      {org.id === selected?.id && org.organizationType === "TOURNAMENT" && (
                        <EventList
                          events={tournament.events}
                          loading={tournament.loading}
                          error={tournament.error}
                          eventId={tournament.event?.id}
                          onSelect={tournament.pick}
                        />
                      )}
                    </Fragment>
                  ))}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4">
                    <span className="text-xs text-white/80">{`Showing ${from} to ${to} of ${results?.total ?? 0} organizations`}</span>
                    <Pagination page={page} pageCount={results?.totalPages ?? 0} onChange={goToPage} />
                  </div>
                </>
              ) : (
                <p className={cn(CARD, "rounded-[8px] p-6 text-[15px] text-[#a8a8a8]")}>
                  No organizations match these filters. Try a wider radius or a bigger budget, or clear some of the
                  other filters.
                </p>
              )}
            </section>
    
            {selected && shown && (
              <PackagesPanel
                key={selected.id}
                org={selected}
                event={tournament.event}
                eventsLoading={tournament.loading}
                budgetCents={budgetCentsOf(shown)}
                radiusMiles={results?.radiusMiles ?? null}
                onActivated={() => setRefreshes((n) => n + 1)}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
