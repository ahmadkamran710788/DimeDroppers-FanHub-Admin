"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import FilterDropdown from "@/components/common/filter-dropdown";
import FiltersPopover from "@/components/common/filters-popover";
import PageHeading from "@/components/common/page-heading";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import Tabs from "@/components/common/tabs";
import CampaignCard from "@/components/organization/buy-tickets/campaign-card";
import { plural } from "@/components/organization/buy-tickets/data";
import GamesTable from "@/components/organization/buy-tickets/games-table";
import OrdersTab from "@/components/organization/buy-tickets/orders-tab";
import { useTicketCampaigns } from "@/components/organization/buy-tickets/use-ticket-campaigns";
import { useTicketGames, type GameTicketFilter } from "@/components/organization/buy-tickets/use-ticket-games";
import { useTicketOverview } from "@/components/organization/buy-tickets/use-ticket-overview";
import EventSelect from "@/components/organization/event-select";
import { useOrgTeams } from "@/components/organization/teams/use-org-teams";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSelectedEvent } from "@/context/selected-event";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";

const TABS = ["Schedules", "Orders"] as const;
type Tab = (typeof TABS)[number];

const PAGE_SIZE = 10;
// Wait this long after the last keystroke before searching the API.
const SEARCH_DELAY_MS = 300;

const TICKET_FILTERS: { label: string; value: GameTicketFilter }[] = [
  { label: "All tickets", value: "all" },
  { label: "On sale", value: "on-sale" },
  { label: "Not on sale", value: "not-on-sale" },
  { label: "Ended", value: "ended" },
];

type HomeAway = "" | "home" | "away" | "neutral";

interface Filters {
  homeAway: HomeAway;
  sports: string;
  level: string;
}

const NO_FILTERS: Filters = { homeAway: "", sports: "", level: "" };

const HOME_AWAY_OPTIONS = [
  { label: "All", value: "" },
  { label: "Home", value: "home" },
  { label: "Away", value: "away" },
  { label: "Neutral", value: "neutral" },
];

// Figma 10.1b: white Inter Medium 16/24 labels over the popover's fields.
const FILTER_LABEL = "text-white leading-6";

// The "All …" option plus each distinct value, sorted.
const optionsOf = (all: string, values: string[]) => [
  { label: all, value: "" },
  ...[...new Set(values.filter((v) => v && v !== "—"))].sort().map((v) => ({ label: v, value: v })),
];

// Figma 10.1 Buy Tickets: the three stat tiles, the ticket campaigns, and the Schedules | Orders tabs: the games fans
// can buy tickets for (search, ticket status, Filters; an opened game shows its tickets sold) and every order. All
// from /fanhub/org/tickets.
export default function BuyTicketsPage() {
  const router = useRouter();
  const { overview } = useTicketOverview();
  const { campaigns, loading: campaignsLoading } = useTicketCampaigns();
  const [tab, setTab] = useState<Tab>("Schedules");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<GameTicketFilter>("all");
  // What the table shows, and the choices in the open Filters popover until "Show n games".
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [draft, setDraft] = useState<Filters>(NO_FILTERS);
  const [page, setPage] = useState(1);
  // The game whose tickets sold are open under its row.
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // A tournament has no home side, no teams of its own to filter by and no GoFan link; it lists one event's games,
  // the one in the shared event picker.
  const isTournament = orgKindOf(useAuth().org) === "tournament";
  const { event, setEvent } = useSelectedEvent();
  const eventId = isTournament ? (event?.id ?? "") : "";
  const { games, total, loading: gamesLoading } = useTicketGames({ page, limit: PAGE_SIZE, search, status, ...filters, eventId });
  // How many games the popover's choices would show, for its "Show n games".
  const { total: draftTotal } = useTicketGames({ page: 1, limit: 1, search, status, ...draft, eventId });
  // The sports and levels to filter by are the org's teams'.
  const { teams } = useOrgTeams();
  const sportOptions = useMemo(() => optionsOf("All sports", teams.map((t) => t.sport)), [teams]);
  const levelOptions = useMemo(() => optionsOf("All levels", teams.map((t) => t.level)), [teams]);

  const activeFilters = Object.values(filters).filter(Boolean).length;
  const filtered = !!search || status !== "all" || activeFilters > 0;
  const cards = overview?.cards;

  const onSearch = (value: string) => {
    setQuery(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setSearch(value.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
  };

  const setDraftField = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [key]: e.target.value }));

  // Figma's sentence-case "Stat tile" labels. A tournament has no home side.
  const stats: Stat[] = [
    { label: "Scheduled games", value: cards ? String(cards.scheduledGames) : "—", caption: "With ticket campaigns" },
    { label: "Upcoming games", value: cards ? String(cards.upcomingGames) : "—", caption: "Tickets on sale" },
    ...(isTournament
      ? []
      : [
          {
            label: "Home games",
            value: cards ? String(cards.homeGames.value) : "—",
            caption: cards ? `${cards.homeGames.awayOrNeutral} away / neutral` : "",
          },
        ]),
  ];

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Buy Tickets"
        description="Manage your ticket campaigns and the games fans can buy tickets for."
        className="lg:min-h-[94px]"
        descriptionClassName="max-w-none"
        actions={
          <Button
            variant="cta"
            label="Create Campaign"
            onClick={() => router.push(routes.ui.createTicketCampaign)}
            className="shrink-0"
          />
        }
      />

      {/* Figma 10.1: the three tiles side by side (a tournament has two); on phones StatGrid puts them two a row. */}
      <StatGrid className={cn("grid-cols-1 gap-4 lg:gap-10", isTournament ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
        {stats.map((stat) => (
          // Figma 10.1's captions are Inter 14/19.
          <StatCard key={stat.label} {...stat} tall captionClassName="text-sm leading-[19px]" />
        ))}
      </StatGrid>

      <CampaignCard
        campaigns={campaigns}
        loading={campaignsLoading}
        onEdit={(c) => router.push(routes.ui.editTicketCampaign(c.id))}
        onCreate={() => router.push(routes.ui.createTicketCampaign)}
      />

      {/* Schedules | Orders */}
      <section className="rounded-[8px] p-4 lg:p-6 flex flex-col gap-6 bg-[#ffffff0f] isolate">
        <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ Schedules: total }} size="panel" />

        {tab === "Orders" ? (
          <OrdersTab campaigns={campaigns} />
        ) : (
          <>
            <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
              <SearchInput value={query} onChange={(e) => onSearch(e.target.value)} aria-label="Search games" className="md:flex-1 min-w-0" />
              <div className="flex flex-wrap items-start gap-4 md:gap-6">
                {isTournament && (
                  <EventSelect
                    value={event?.id ?? ""}
                    onChange={(id, name) => {
                      setEvent(id ? { id, name } : null);
                      setPage(1);
                    }}
                    allowAll={false}
                    selectedName={event?.name}
                  />
                )}
                <FilterDropdown
                  label="All tickets"
                  variant="glass"
                  icon={<Image src="/icons/icon-filter-tag-24.svg" alt="" width={24} height={24} className="size-6 shrink-0" />}
                  options={TICKET_FILTERS}
                  value={status}
                  clearable={false}
                  align="right"
                  onChange={(v) => {
                    setStatus(v as GameTicketFilter);
                    setPage(1);
                  }}
                />
                {/* A tournament gets none of these filters (no home side, no teams of its own). */}
                {!isTournament && (
                  <FiltersPopover
                    activeCount={activeFilters}
                    openStroke="white"
                    onOpen={() => setDraft(filters)}
                    onClear={() => setDraft(NO_FILTERS)}
                    onCancel={() => setDraft(filters)}
                    applyLabel={`Show ${plural(draftTotal, "game")}`}
                    onApply={() => {
                      setFilters(draft);
                      setPage(1);
                    }}
                  >
                    <Select
                      label="Home / Away"
                      labelClassName={FILTER_LABEL}
                      name="filter-home-away"
                      value={draft.homeAway}
                      onChange={setDraftField("homeAway")}
                      options={HOME_AWAY_OPTIONS}
                    />
                    <Select
                      label="Sport"
                      labelClassName={FILTER_LABEL}
                      name="filter-sport"
                      value={draft.sports}
                      onChange={setDraftField("sports")}
                      options={sportOptions}
                    />
                    <Select
                      label="Level"
                      labelClassName={FILTER_LABEL}
                      name="filter-level"
                      value={draft.level}
                      onChange={setDraftField("level")}
                      options={levelOptions}
                    />
                  </FiltersPopover>
                )}
              </div>
            </div>

            {games.length > 0 && <p className="text-sm leading-5 text-white opacity-70">Click a game to see the tickets sold for it.</p>}

            <GamesTable
              games={games}
              loading={gamesLoading}
              emptyText={
                isTournament && !eventId
                  ? "Pick an event to see its games."
                  : filtered
                    ? "No games match your filters."
                    : "No games on your schedule yet."
              }
              isTournament={isTournament}
              expandedId={expandedId}
              onToggle={(id) => setExpandedId((open) => (open === id ? null : id))}
              page={page}
              pageCount={Math.ceil(total / PAGE_SIZE)}
              total={total}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
