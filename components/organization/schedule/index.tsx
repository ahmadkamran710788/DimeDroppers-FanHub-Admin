"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import FiltersPopover from "@/components/common/filters-popover";
import Loader from "@/components/common/loader";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import Tabs from "@/components/common/tabs";
import { useOrgGames } from "@/components/organization/media/use-org-games";
import EventSelect from "@/components/organization/event-select";
import DeleteGameModal from "@/components/organization/schedule/delete-game-modal";
import EventGames from "@/components/organization/schedule/event-games";
import FanGameCard from "@/components/organization/schedule/fan-game-card";
import { gameStart } from "@/components/organization/schedule/game-date";
import GamesTable from "@/components/organization/schedule/games-table";
import MiniCalendar from "@/components/organization/schedule/mini-calendar";
import NextGameCard from "@/components/organization/schedule/next-game-card";
import { downloadScheduleCsv, loadAllGames, printSchedule } from "@/components/organization/schedule/schedule-export";
import ScheduleTools from "@/components/organization/schedule/schedule-tools";
import SideCard from "@/components/organization/schedule/side-card";
import { useOrgTeams } from "@/components/organization/teams/use-org-teams";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSelectedEvent } from "@/context/selected-event";
import { useSetup } from "@/context/setup";
import apiCall, { backendFetch } from "@/utils/api-call";
import { cn } from "@/utils/cn";
import { SCHEDULE_SEASON_FILTERS } from "@/utils/constants/schedule";
import { routes } from "@/utils/routes";
import type { ExposureEventsResponse } from "@/utils/types/exposure-event";
import type { ScheduleItem, ScheduleListResponse, SchedulePagination, ScheduleSummary } from "@/utils/types/schedule";

// ─── Games (school) ─────────────────────────────────────────────────────────────

// Redesign 2.1: Upcoming / Past / All games replace the single "Games" tab and the Upcoming dropdown.
const GAME_TABS = ["Upcoming", "Past", "All games"] as const;
type GamesTab = (typeof GAME_TABS)[number];

const PAGE_SIZE = 10;

// Redesign 2.3 filters popover: Team, Home / Away, Season, Venue ("" = all).
const DEFAULT_FILTERS = { teamId: "", homeAway: "", season: "", venue: "" };
type GameFilters = typeof DEFAULT_FILTERS;

const HOME_AWAY_OPTIONS = [
  { label: "Home and away", value: "" },
  { label: "Home", value: "home" },
  { label: "Away", value: "away" },
  { label: "Neutral", value: "neutral" },
];

// The API's "today", for the next game.
const apiToday = () => new Date().toISOString().slice(0, 10);
// This month as "YYYY-MM", the calendar's month when there's no next game.
const thisMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

// Upcoming / Past by each game's match status (not by date), so a game later today is Upcoming and one that has
// finished today is Past.
function tabParams(tab: GamesTab): Record<string, string> {
  if (tab === "Upcoming") return { view: "upcoming" };
  if (tab === "Past") return { view: "past" };
  return {};
}

function filterParams(filters: GameFilters, search: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (search) params.search = search;
  if (filters.teamId) params.teamId = filters.teamId;
  if (filters.homeAway) params.homeAway = filters.homeAway;
  if (filters.season) params.season = filters.season;
  if (filters.venue) params.venue = filters.venue;
  return params;
}

const filterCount = (f: GameFilters) => Object.values(f).filter(Boolean).length;
const sameFilters = (a: GameFilters, b: GameFilters) =>
  (Object.keys(a) as (keyof GameFilters)[]).every((k) => a[k] === b[k]);

// Past reads newest-first; the other tabs run in date order.
const defaultSort = (tab: GamesTab): "asc" | "desc" => (tab === "Past" ? "desc" : "asc");

// How many games a query matches (one row asked for, the total read from the paging).
async function countGames(params: Record<string, string>): Promise<number | null> {
  const result = await apiCall<ScheduleListResponse>({
    endpoint: routes.api.listSchedules,
    method: "GET",
    data: { page: 1, limit: 1, ...params },
  });
  return result.success ? (result.data?.data?.[0]?.pagination?.total ?? 0) : null;
}

// A count, or "—" until it has loaded (as on the other pages' stat cards).
const countOrDash = (n: number | null | undefined) => (n == null ? "—" : String(n));

// Redesign 2.1 KPI cards: label first, the big number, one line of context.
function buildStats(s: ScheduleSummary | null): Stat[] {
  return [
    { label: "Total Games", value: countOrDash(s?.totalGames), caption: "This season" },
    { label: "Home Games", value: countOrDash(s?.homeGames), caption: s ? `${s.homePercent}% of total` : "—" },
    { label: "Away Games", value: countOrDash(s?.awayGames), caption: s ? `${s.awayPercent}% of total` : "—" },
    { label: "Events", value: countOrDash(s?.events), caption: "Practices and other events" },
  ];
}

// ─── Tournament ────────────────────────────────────────────────────────────────

// A tournament's next game: the first upcoming game of the event in the shared picker, with both of its teams
// (the organisation isn't one of them), on the same fan card as a school's.
function TournamentNextGameCard() {
  const { games } = useOrgGames();
  // Games come by start time; the first not yet played or live.
  const game = games?.find((g) => g.status === "upcoming");
  if (!game) return null;
  // `start` is the real instant here, so it's shown in local time.
  const start = new Date(game.start);
  return (
    <SideCard title="Next Game">
      <FanGameCard
        left={{ name: game.home.shortName || "TBD", logoUrl: game.home.logo || undefined }}
        right={{ name: game.away.shortName || "TBD", logoUrl: game.away.logo || undefined }}
        dateLabel={start.toLocaleDateString("en-US", { month: "long", day: "numeric" }).toUpperCase()}
        timeLabel={start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
      />
    </SideCard>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SchedulePage() {
  const router = useRouter();
  // By the org's type (/me organizationType): a school gets the Upcoming / Past / All games tabs, Add Game and
  // Schedule tools; a tournament gets its synced events only.
  const { org } = useAuth();
  const isTournament = orgKindOf(org) === "tournament";

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);
  const [deleteTarget, setDeleteTarget] = useState<ScheduleItem | null>(null);

  // ── School games ──
  const [tab, setTab] = useState<GamesTab>("Upcoming");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<GameFilters>(DEFAULT_FILTERS);
  // The popover's fields until "Show N games" applies them.
  const [draft, setDraft] = useState<GameFilters>(DEFAULT_FILTERS);
  const [games, setGames] = useState<ScheduleItem[]>([]);
  const [pagination, setPagination] = useState<SchedulePagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState<Partial<Record<GamesTab, number>>>({});
  const [summary, setSummary] = useState<ScheduleSummary | null>(null);
  const [venues, setVenues] = useState<string[]>([]);
  // The seasons the games use, from filter-options; null keeps the fixed Fall / Winter / Spring / Summer.
  const [seasons, setSeasons] = useState<string[] | null>(null);
  // The refreshKey the filter options were read for (null: not yet, or the read failed).
  const venuesFor = useRef<number | null>(null);
  const [nextGame, setNextGame] = useState<ScheduleItem | null>(null);
  const [draftCount, setDraftCount] = useState<{ key: string; count: number } | null>(null);
  const { teams } = useOrgTeams(!isTournament);
  const { savedSchool } = useSetup();
  // Export / Print read every game first.
  const [exporting, setExporting] = useState(false);

  // ── Tournament ──
  // The event picked at the top: its games fill the panel. Shared with every page's event picker.
  const { event: pickedEvent, setEvent: setPickedEvent, noEvents } = useSelectedEvent();
  // Every synced event, for the Events stat card.
  const [eventsOrgTotal, setEventsOrgTotal] = useState<number | null>(null);

  // Debounce search — also back to page 1 so results reflect the new query.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  // The open tab's page of games.
  useEffect(() => {
    if (isTournament) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    apiCall<ScheduleListResponse>({
      endpoint: routes.api.listSchedules,
      method: "GET",
      data: { page, limit: PAGE_SIZE, sortOrder, ...tabParams(tab), ...filterParams(filters, debouncedSearch) },
    }).then((result) => {
      if (cancelled) return;
      const body = result.success ? result.data?.data?.[0] : undefined;
      setGames(body?.items ?? []);
      setPagination(body?.pagination ?? null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isTournament, tab, sortOrder, page, filters, debouncedSearch, refreshKey]);

  // Each tab's count, for "Upcoming (22) · Past (44) · All games (66)", after the search and filters.
  useEffect(() => {
    if (isTournament) return;
    let cancelled = false;
    const shared = filterParams(filters, debouncedSearch);
    Promise.all(GAME_TABS.map((t) => countGames({ ...tabParams(t), ...shared }))).then((totals) => {
      if (cancelled) return;
      setCounts(Object.fromEntries(GAME_TABS.flatMap((t, i) => (totals[i] === null ? [] : [[t, totals[i]]]))));
    });
    return () => {
      cancelled = true;
    };
  }, [isTournament, filters, debouncedSearch, refreshKey]);

  // The season's totals for the KPI cards, from every game (no filters). The summary counts every game whatever
  // the page size, so one row is asked for.
  useEffect(() => {
    if (isTournament) return;
    let cancelled = false;
    apiCall<ScheduleListResponse>({
      endpoint: routes.api.listSchedules,
      method: "GET",
      data: { page: 1, limit: 1 },
    }).then((result) => {
      if (cancelled || !result.success) return;
      const body = result.data?.data?.[0];
      if (body?.summary) setSummary(body.summary);
    });
    return () => {
      cancelled = true;
    };
  }, [isTournament, refreshKey]);

  // The Season and Venue filters' choices: read when the filters first open (and again after a game changes).
  // GET /schedules/filter-options lists every season and venue the games use; a server without it (404, before the
  // backend change is deployed) falls back to the venues of the first 100 games and the fixed seasons.
  const loadVenues = () => {
    if (venuesFor.current === refreshKey) return;
    const key = refreshKey;
    venuesFor.current = key;
    void backendFetch(routes.api.scheduleFilterOptions)
      .then(async (res) => {
        type Options = { data?: { seasons?: string[]; venues?: string[] }[] };
        const body = res.ok ? ((await res.json().catch(() => null)) as Options | null) : null;
        const options = body?.data?.[0];
        if (venuesFor.current !== key) return;
        if (!options) return loadVenuesFromGames(key);
        setSeasons(options.seasons ?? []);
        setVenues(options.venues ?? []);
      })
      .catch(() => loadVenuesFromGames(key));
  };

  const loadVenuesFromGames = (key: number) => {
    apiCall<ScheduleListResponse>({
      endpoint: routes.api.listSchedules,
      method: "GET",
      data: { page: 1, limit: 100, sortOrder: "asc" },
    }).then((result) => {
      if (!result.success) {
        if (venuesFor.current === key) venuesFor.current = null;
        return;
      }
      if (venuesFor.current !== key) return;
      const items = result.data?.data?.[0]?.items ?? [];
      const names = new Set(items.map((g) => g.location?.trim()).filter((l): l is string => !!l));
      setVenues([...names].sort((a, b) => a.localeCompare(b)));
    });
  };

  // The next game (Next Game card, and the month the calendar opens on), whatever the filters.
  useEffect(() => {
    if (isTournament) return;
    let cancelled = false;
    apiCall<ScheduleListResponse>({
      endpoint: routes.api.listSchedules,
      method: "GET",
      data: { page: 1, limit: 5, sortOrder: "asc", from: apiToday() },
    }).then((result) => {
      if (cancelled || !result.success) return;
      const items = result.data?.data?.[0]?.items ?? [];
      const now = Date.now();
      setNextGame(items.find((g) => new Date(gameStart(g)).getTime() > now) ?? items[0] ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [isTournament, refreshKey]);

  // "Show N games": how many games the popover's choices would show, before applying them.
  const draftKey = JSON.stringify([tab, draft, debouncedSearch]);
  const draftIsApplied = sameFilters(draft, filters);
  useEffect(() => {
    if (isTournament || draftIsApplied) return;
    let cancelled = false;
    const t = setTimeout(() => {
      countGames({ ...tabParams(tab), ...filterParams(draft, debouncedSearch) }).then((count) => {
        if (!cancelled && count !== null) setDraftCount({ key: draftKey, count });
      });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [isTournament, draftIsApplied, draftKey, tab, draft, debouncedSearch]);
  const previewCount = draftIsApplied ? (pagination?.total ?? counts[tab]) : draftCount?.key === draftKey ? draftCount.count : undefined;
  const applyLabel = previewCount === undefined ? "Show games" : `Show ${previewCount} ${previewCount === 1 ? "game" : "games"}`;

  // A tournament's synced events, counted for the Events stat card.
  useEffect(() => {
    if (!isTournament) return;
    let cancelled = false;
    apiCall<ExposureEventsResponse>({
      endpoint: routes.api.listExposureEvents,
      method: "GET",
      data: { page: 1, limit: 1 },
    }).then((result) => {
      if (cancelled) return;
      const body = result.success ? result.data?.data?.[0] : undefined;
      if (body) setEventsOrgTotal(body.summary.all);
    });
    return () => {
      cancelled = true;
    };
  }, [isTournament]);

  // A tournament gets only the Events card, counting its synced events; Total / Home / Away Games are a school's.
  const stats = isTournament
    ? [{ label: "Events", value: countOrDash(eventsOrgTotal), caption: "Synced events" }]
    : buildStats(summary);

  const teamOptions = [
    { label: "All teams", value: "" },
    ...teams.map((t) => ({ label: t.level && t.level !== "—" ? `${t.name} · ${t.level}` : t.name, value: t.id })),
  ];
  const seasonOptions = [
    { label: "All seasons", value: "" },
    ...(seasons ? seasons.map((v) => ({ label: v, value: v })) : SCHEDULE_SEASON_FILTERS),
  ];
  const venueOptions = [{ label: "All venues", value: "" }, ...venues.map((v) => ({ label: v, value: v }))];
  const setDraftField = (key: keyof GameFilters) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [key]: e.target.value }));

  const searching = !!debouncedSearch || filterCount(filters) > 0;

  // Export Schedule (CSV, or PDF through the print dialog) and Print Schedule: the whole season, in date order.
  const withAllGames = async (handle: (games: ScheduleItem[]) => void) => {
    if (exporting) return;
    setExporting(true);
    const all = await loadAllGames();
    setExporting(false);
    if (!all) {
      toast.error("Couldn't read your schedule. Please try again.");
      return;
    }
    if (all.length === 0) {
      toast.error("There are no games to export yet.");
      return;
    }
    handle(all);
  };
  const printAll = () => withAllGames((all) => printSchedule(all, savedSchool?.name?.trim() || "Schedule"));

  return (
    <div className="flex flex-col gap-6 lg:gap-10">
      <DeleteGameModal game={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={refresh} />
      {/* Page header: the actions beside the title (redesign 2.1). Figma keeps the block 94px tall, with the 92px of
          title and description at its top. */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 lg:min-h-[94px]">
        <div className="flex-1 min-w-0 sm:min-w-[240px] flex flex-col text-white">
          <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] leading-none lg:leading-[68px] uppercase">
            Schedule
          </h2>
          <p className="text-base leading-6">Manage your games, events, and schedule information.</p>
        </div>
        <div className="min-w-0 flex flex-wrap items-start gap-4">
          {/* Tournament: one event at a time (the newest at first), to drill into its divisions and teams. */}
          {isTournament && (
            <EventSelect
              value={pickedEvent?.id ?? ""}
              allowAll={false}
              selectedName={pickedEvent?.name}
              fullOnPhone
              onChange={(id, name) => setPickedEvent(id ? { id, name } : null)}
            />
          )}
          {/* Figma: both buttons hug their labels with 24px padding (175px and 128px). */}
          <Button
            variant="glass"
            label="Import Schedule"
            onClick={() => router.push(routes.ui.importSchedule)}
            // On phones the buttons fill their row.
            className="px-6 max-sm:grow"
          />
          {!isTournament && (
            <Button variant="cta" label="Add Game" onClick={() => router.push(routes.ui.addGame)} className="px-6 max-sm:grow" />
          )}
        </div>
      </div>

      {/* KPI cards: one row of four. */}
      <StatGrid className={cn("grid-cols-1 gap-6 lg:gap-10", !isTournament && "sm:grid-cols-2 xl:grid-cols-4")}>
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} tall />
        ))}
      </StatGrid>

      <div className="flex flex-col xl:flex-row items-start gap-6 lg:gap-10">
        {/* Games panel: 6% white. At 1440px Figma gives it 736px (the 688px table and its padding) and lets the
            348px right column run 4px past the content edge, so it keeps that width there. */}
        <section className="w-full flex-1 min-w-0 min-[1440px]:min-w-[736px] rounded-[8px] bg-[#ffffff0f] p-4 lg:p-6 flex flex-col gap-6 isolate">
          {isTournament ? (
            <Tabs tabs={["Events"] as const} active="Events" onChange={() => {}} labels={{ Events: "Schedule" }} />
          ) : (
            <Tabs
              scroll
              tabs={GAME_TABS}
              active={tab}
              counts={counts}
              onChange={(t) => {
                setTab(t);
                setSortOrder(defaultSort(t));
                setPage(1);
              }}
            />
          )}

          {/* A tournament shows one event's games at a time (the newest until another is picked). */}
          {isTournament ? (
            pickedEvent ? (
              <EventGames key={pickedEvent.id} eventId={pickedEvent.id} eventName={pickedEvent.name} />
            ) : noEvents ? (
              <p className="py-12 text-center text-sm text-white/60">Pick an event to see its schedule.</p>
            ) : (
              <div className="flex justify-center items-center py-12">
                <Loader />
              </div>
            )
          ) : (
            <>
              {/* Search and one Filters button (redesign 2.3). */}
              <div className="flex max-sm:flex-wrap items-start gap-4 lg:gap-6">
                <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 max-sm:basis-full" />
                <FiltersPopover
                  // Figma 2.3: the open Filters button takes a white stroke.
                  openStroke="white"
                  activeCount={filterCount(filters)}
                  onOpen={() => {
                    setDraft(filters);
                    loadVenues();
                  }}
                  onClear={() => setDraft(DEFAULT_FILTERS)}
                  onCancel={() => setDraft(filters)}
                  applyLabel={applyLabel}
                  onApply={() => {
                    setFilters(draft);
                    setPage(1);
                  }}
                >
                  <Select label="Team" name="filterTeam" value={draft.teamId} onChange={setDraftField("teamId")} options={teamOptions} labelClassName="text-white leading-6" />
                  <Select label="Home / Away" name="filterHomeAway" value={draft.homeAway} onChange={setDraftField("homeAway")} options={HOME_AWAY_OPTIONS} labelClassName="text-white leading-6" />
                  <Select label="Season" name="filterSeason" value={draft.season} onChange={setDraftField("season")} options={seasonOptions} labelClassName="text-white leading-6" />
                  <Select label="Venue" name="filterVenue" value={draft.venue} onChange={setDraftField("venue")} options={venueOptions} labelClassName="text-white leading-6" />
                </FiltersPopover>
              </div>

              <GamesTable
                games={games}
                loading={loading}
                emptyText={searching ? "No games match your search or filters." : "No games scheduled yet."}
                sortOrder={sortOrder}
                onToggleSort={() => {
                  setSortOrder((s) => (s === "asc" ? "desc" : "asc"));
                  setPage(1);
                }}
                onEdit={(g) => router.push(routes.ui.editGame(g.id))}
                onDuplicate={(g) => router.push(routes.ui.duplicateGame(g.id))}
                onDelete={setDeleteTarget}
                page={page}
                pageCount={pagination?.totalPages ?? 1}
                total={pagination?.total ?? 0}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
              />
            </>
          )}

        </section>

        {/* Right column: Next Game, Calendar, Schedule tools. */}
        <aside className="w-full xl:w-[348px] shrink-0 flex flex-col gap-6 lg:gap-10">
          {isTournament ? <TournamentNextGameCard /> : <NextGameCard game={nextGame} />}
          {/* Opens on the next game's month. Keyed by the month it shows, so it remounts only when the next game
              turns out to be in another month, and this month isn't read twice. */}
          <MiniCalendar key={nextGame?.start.slice(0, 7) ?? thisMonth()} initialDate={nextGame?.start} refreshKey={refreshKey} />
          {!isTournament && (
            <ScheduleTools
              onAddGame={() => router.push(routes.ui.addGame)}
              onBulkAdd={() => router.push(routes.ui.importSchedule)}
              onExportCsv={() => withAllGames(downloadScheduleCsv)}
              onExportPdf={printAll}
              onPrint={printAll}
              busy={exporting}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
