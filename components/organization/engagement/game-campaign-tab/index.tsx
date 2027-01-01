"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import FilterDropdown from "@/components/common/filter-dropdown";
import GameStatusTag, { type GameStatusTagState } from "@/components/common/game-status-tag";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import type { Stat } from "@/components/common/stat-card";
import StatusPill from "@/components/common/status-pill";
import Tabs from "@/components/common/tabs";
import { ENGAGEMENT_PAGE_SIZE } from "@/components/organization/engagement/settings-table";
import { CampaignCard, StatTiles } from "@/components/organization/engagement/tab-body";
import { useCampaignCounts } from "@/components/organization/engagement/use-campaign-counts";
import { useEngagementCampaigns } from "@/components/organization/engagement/use-engagement-campaigns";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";
import type {
  CampaignMatch,
  EngagementDisplayStatus,
  GamePhase,
  PredictionCampaign,
  PredictionStats,
  VotingCampaign,
  VotingStats,
} from "@/utils/types/engagement";

export type GameTab = "predictions" | "voting";
type Row = PredictionCampaign | VotingCampaign;

// What differs between the two tabs: names, and where the entry counts live.
const COPY: Record<
  GameTab,
  {
    title: string;
    column: string;
    // "Available predictions" / "Available voting" (Figma 13.3 / 13.7).
    available: string;
    plural: string;
    entries: string;
    // The live phase tag: Figma 13.3 says "Live", 13.7 "Live game".
    live: string;
    rowEntries: (r: Row) => number;
    total: (s: PredictionStats | VotingStats) => number;
  }
> = {
  predictions: {
    title: "Predictions",
    column: "Prediction Campaign",
    available: "Available predictions",
    plural: "predictions",
    entries: "Entries",
    live: "Live",
    rowEntries: (r) => (r as PredictionCampaign).entriesCount,
    total: (s) => (s as PredictionStats).totalEntries.value,
  },
  voting: {
    title: "Voting",
    column: "Voting Campaign",
    available: "Available voting",
    plural: "polls",
    entries: "Votes",
    live: "Live game",
    rowEntries: (r) => (r as VotingCampaign).votesCount,
    total: (s) => (s as VotingStats).totalVotes.value,
  },
};

// The status tabs and the API status each one asks for ("" = all). Active asks for OPEN (on and not yet locked,
// matching the Active tile) where the API knows it, else ACTIVE.
const STATUS_TABS = ["All", "Active", "Finalized"] as const;
type StatusTab = (typeof STATUS_TABS)[number];
const TAB_STATUS: Record<StatusTab, string> = { All: "", Active: "ACTIVE", Finalized: "RESOLVED" };
const TAB_COUNT: Record<StatusTab, "all" | "active" | "finalized"> = { All: "all", Active: "active", Finalized: "finalized" };

const SORTS = [
  { label: "Newest generated", value: "newest" },
  { label: "Oldest generated", value: "oldest" },
];

const PHASES = [
  { label: "All phases", value: "" },
  { label: "Pre-game", value: "PRE_GAME" },
  { label: "Live game", value: "LIVE" },
  { label: "Post-game", value: "POST_GAME" },
];

// Figma's "Game status tag" per phase: blue before the game, red with the dot while live, grey after. The live
// label comes from the tab's COPY.
const PHASE_TAG: Record<GamePhase, { state: GameStatusTagState; label: string | null }> = {
  PRE_GAME: { state: "upcoming", label: "Pre-game" },
  LIVE: { state: "live", label: null },
  POST_GAME: { state: "final", label: "Post-game" },
};

// The status chips: Active is the solid green pill with navy text (as on Challenges and Team Shop), Finalized and
// Off Figma's grey one (#ffffff2e, #ccc text); Upcoming, Locked and Cancelled keep their tinted fills.
const STATUS_CHIP: Record<EngagementDisplayStatus, { label: string; fill: string; text: string }> = {
  OPEN: { label: "Active", fill: "bg-[#65c162]", text: "text-[#0b1c2d]" },
  UPCOMING: { label: "Upcoming", fill: "bg-[#4f80ff2e]", text: "text-[#8fb0ff]" },
  CLOSED: { label: "Locked", fill: "bg-[#f5a82e2e]", text: "text-[#ffc766]" },
  RESOLVED: { label: "Finalized", fill: "bg-[#ffffff2e]", text: "text-[#cccccc]" },
  CANCELLED: { label: "Cancelled", fill: "bg-[#f05c5c2e]", text: "text-[#ff9494]" },
  OFF: { label: "Off", fill: "bg-[#ffffff2e]", text: "text-[#cccccc]" },
};

// Figma's columns: the campaign takes what is left of 1072px.
const COLUMNS = "grid grid-cols-[minmax(0,1fr)_272px_120px_136px_152px_120px_92px] items-center @max-[1072px]:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_112px_112px_120px_112px_80px]";
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
const HEAD_TEXT = "text-sm font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap @max-[1072px]:whitespace-normal";
const SMALL = "text-sm leading-[19px] text-[#ffffff99]";

const count = (n: number) => n.toLocaleString("en-US");
// "Dec 16, 11:00 AM".
const dayTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

// "Dec 16, 1:00 PM EST · Twin Lakes Academy MS".
const matchLine = (m: CampaignMatch) =>
  [
    m.startsAt &&
      new Date(m.startsAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }),
    m.venue,
    m.court,
  ]
    .filter(Boolean)
    .join(" · ");

// "0d 2h 8m" until the entries lock; null once they have.
function timeLeft(endsAt: string, now: number) {
  const ms = new Date(endsAt).getTime() - now;
  if (ms <= 0) return null;
  const m = Math.floor(ms / 60000);
  return `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h ${m % 60}m`;
}

// A filter's 24px icon (Figma "Filter icon · sort" / "· calendar").
const FilterIcon = ({ src }: { src: string }) => <Image src={src} alt="" width={24} height={24} className="size-6 shrink-0" />;

// A team's 28px round logo: its own, else the organisation's (like the other pages), else the neutral crest.
function TeamLogo({ team }: { team: CampaignMatch["home"] }) {
  const { savedSchool } = useSetup();
  const src = team.logoUrl || savedSchool?.logoUrl || FALLBACK_CREST;
  return (
    <span className="size-7 shrink-0 rounded-[14px] bg-white overflow-hidden flex items-center justify-center">
      <Image src={src} alt="" width={24} height={24} unoptimized={src.startsWith("http")} className="size-6 object-contain" />
    </span>
  );
}

// The five tiles (Figma 13.3 / 13.7).
function tiles(tab: GameTab, stats: PredictionStats | VotingStats | null, finalized: number | null | undefined): Stat[] {
  const { available, plural, entries, total } = COPY[tab];
  const v = (n: number | null | undefined) => (n == null ? "—" : count(n));
  return [
    { label: available, value: v(stats?.available), caption: "Not cancelled" },
    {
      label: "Active",
      value: v(stats?.active),
      caption: stats?.lockingIn24h != null ? `${count(stats.lockingIn24h)} locks in 24 hours` : `Open for ${entries.toLowerCase()} now`,
    },
    { label: "Finalized", value: v(finalized), caption: "Results sent to fans" },
    { label: `Total ${entries.toLowerCase()}`, value: v(stats && total(stats)), caption: `Across all ${plural}` },
    { label: "Live game", value: v(stats?.liveGame), caption: "Generated during games" },
  ];
}

// Engagement → Predictions or Voting (Figma 13.3 / 13.7): five tiles, then the campaigns with status tabs, a
// search, the order and the game phase; the game, when each was generated, how long until it locks and its entries.
export default function GameCampaignTab({ tab }: { tab: GameTab }) {
  const copy = COPY[tab];
  const [statusTab, setStatusTab] = useState<StatusTab>("All");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<"newest" | "oldest">("newest");
  const [phase, setPhase] = useState("");
  const [page, setPage] = useState(1);
  const [now, setNow] = useState(() => Date.now());
  // Newer APIs send the tabs' counts with the list; they also know OPEN and the phase filter.
  const [newApi, setNewApi] = useState(false);
  const picked = TAB_STATUS[statusTab];
  const status = picked === "ACTIVE" && newApi ? "OPEN" : picked;
  const { stats: rawStats, campaigns, total, loading } = useEngagementCampaigns(tab, page, {
    search,
    status,
    phase: newApi ? phase : "",
    order,
  });
  const stats = rawStats as PredictionStats | VotingStats | null;
  if (stats?.counts && !newApi) setNewApi(true);
  // Older APIs: read each tab's total with a small list call.
  const fallback = useCampaignCounts(tab, search, !!stats && !stats.counts);
  const counts = stats?.counts ?? fallback;

  // Waits for a pause in typing before asking the API.
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [query]);

  // The countdowns are to the minute.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const rows = campaigns as Row[];
  const pageCount = Math.max(1, Math.ceil(total / ENGAGEMENT_PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * ENGAGEMENT_PAGE_SIZE + 1;
  const to = Math.min(page * ENGAGEMENT_PAGE_SIZE, total);
  const tabCounts = Object.fromEntries(
    STATUS_TABS.flatMap((t) => (counts[TAB_COUNT[t]] != null ? [[t, counts[TAB_COUNT[t]] as number]] : []))
  ) as Partial<Record<StatusTab, number>>;

  return (
    <>
      <StatTiles stats={tiles(tab, stats, stats?.finalized ?? counts.finalized)} />

      <CampaignCard title={copy.title}>
        {/* Figma's "Status filter": the tabs 38px tall on their own 2px rule. */}
        <Tabs
          tabs={STATUS_TABS}
          active={statusTab}
          onChange={(t) => {
            setStatusTab(t);
            setPage(1);
          }}
          counts={tabCounts}
          size="panel"
          className="h-10 pb-0.5"
        />

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaign or team"
            aria-label={`Search ${copy.plural}`}
            className="sm:flex-1 sm:min-w-0"
          />
          {/* Figma's "Sort" and phase filters: 48px glass with a 24px icon, 16px in, 8px gaps; the search takes the rest. */}
          <FilterDropdown
            label="Newest generated"
            variant="glass"
            icon={<FilterIcon src="/icons/icon-arrow-down-24.svg" />}
            options={SORTS}
            value={order}
            clearable={false}
            align="right"
            onChange={(v) => {
              setOrder(v as "newest" | "oldest");
              setPage(1);
            }}
            // Figma's 238px box, the chevron at its end (Chrome sets "Newest generated" 2px narrower than Figma).
            className="shrink-0 sm:w-[238px] [&>button]:w-full [&>button>img:last-child]:ml-auto"
          />
          {/* Older APIs can't filter by phase. */}
          {(!stats || newApi) && (
            <FilterDropdown
              label="All phases"
              variant="glass"
              icon={<FilterIcon src="/icons/icon-calendar-24.svg" />}
              options={PHASES}
              value={phase}
              clearable={false}
              align="right"
              onChange={(v) => {
                setPhase(v);
                setPage(1);
              }}
              className="shrink-0"
            />
          )}
        </div>

        <div className="flex flex-col">
          <div className="overflow-x-auto" data-stack="wide">
            <div data-table>
              <div data-head className={cn(COLUMNS, "h-10 bg-[#ffffff14]", RULE)}>
                <span className={cn(HEAD_TEXT, "pl-4 pr-2")}>{copy.column}</span>
                <span className={cn(HEAD_TEXT, "px-2")}>Associated Match</span>
                <span className={cn(HEAD_TEXT, "px-2")}>Game Phase</span>
                <span className={cn(HEAD_TEXT, "px-2")}>Generated</span>
                <span className={cn(HEAD_TEXT, "px-2")}>Time Left</span>
                <span className={cn(HEAD_TEXT, "px-2")}>Status</span>
                <span className={cn(HEAD_TEXT, "pl-2 pr-4 text-right")}>{copy.entries}</span>
              </div>

              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader />
                </div>
              ) : rows.length === 0 ? (
                <p className="py-12 text-center text-sm text-white/40">
                  {search || status || phase ? `No ${copy.plural} match these filters.` : `No ${copy.plural} yet.`}
                </p>
              ) : (
                rows.map((r) => {
                  const left = timeLeft(r.endsAt, now);
                  const chip = STATUS_CHIP[r.displayStatus] ?? STATUS_CHIP.OFF;
                  // Open: the countdown to the lock. Then Locked, or Ended once the results went out.
                  const ended = r.displayStatus === "RESOLVED" ? "Ended" : r.displayStatus === "CANCELLED" ? "Cancelled" : "Locked";
                  return (
                    <div key={r.id} data-row className={cn(COLUMNS, "bg-[#ffffff0a]", RULE)}>
                      <div data-main className="min-w-0 pl-4 pr-2 py-4 flex flex-col gap-1">
                        {/* Figma 13.3 underlines the prediction's name; 13.7 leaves the poll's plain. */}
                        <p
                          className={cn(
                            "text-base font-semibold leading-6 text-white",
                            tab === "predictions" && "underline decoration-from-font [text-decoration-skip-ink:none] [text-underline-position:from-font]"
                          )}
                        >
                          {r.title}
                        </p>
                        <p className={cn(SMALL, "truncate")}>{r.sponsorName ? `Presented by ${r.sponsorName}` : "No sponsor"}</p>
                      </div>

                      <div data-label="Associated match" data-wide className="min-w-0 px-2 py-4 flex flex-col gap-1">
                        {r.match ? (
                          <>
                            <div className="flex items-center gap-2 min-w-0">
                              <TeamLogo team={r.match.home} />
                              <span className="min-w-0 truncate text-sm leading-5 text-white">{r.match.home.name}</span>
                              <span className="shrink-0 text-sm leading-[19px] text-[#ffffff80]">vs</span>
                              <TeamLogo team={r.match.away} />
                              <span className="min-w-0 truncate text-sm leading-5 text-white">{r.match.away.name}</span>
                            </div>
                            {matchLine(r.match) && <p className={SMALL}>{matchLine(r.match)}</p>}
                          </>
                        ) : (
                          <p className="text-sm leading-5 text-white/40">—</p>
                        )}
                      </div>

                      <div data-label="Game phase" className="px-2 py-4 flex items-start">
                        {r.phase ? (
                          <GameStatusTag
                            state={PHASE_TAG[r.phase].state}
                            label={PHASE_TAG[r.phase].label ?? copy.live}
                          />
                        ) : (
                          <span className="text-sm leading-5 text-white/40">—</span>
                        )}
                      </div>

                      <div data-label="Generated" className="px-2 py-4 flex flex-col gap-1 whitespace-nowrap @max-[1072px]:whitespace-normal">
                        <p className="text-sm leading-5 text-white">{dayTime(r.createdAt)}</p>
                        {r.generatedBy && (
                          // The API never names the admin yet (generatedBy.name is always null).
                          <p className={SMALL}>{r.generatedBy.kind === "AUTO" ? "Auto" : (r.generatedBy.name ?? "Admin")}</p>
                        )}
                      </div>

                      <div data-label="Time left" className="min-w-0 px-2 py-4 flex flex-col gap-1">
                        <p className={cn("text-sm leading-5 whitespace-nowrap @max-[1072px]:whitespace-normal", left ? "text-white" : "text-[#ffffff99]")}>
                          {left ?? ended}
                        </p>
                        <p className={SMALL}>{left ? `Locks ${dayTime(r.endsAt)}` : dayTime(r.endsAt)}</p>
                      </div>

                      <div data-label="Status" className="px-2 py-4 flex items-start">
                        <StatusPill label={chip.label} color={chip.fill} textClassName={chip.text} />
                      </div>

                      <div data-label={copy.entries} className="pl-2 pr-4 py-4 flex justify-end">
                        <p className="text-base font-semibold leading-6 text-white">{count(copy.rowEntries(r))}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          {total > 0 && (
            <Pagination
              page={page}
              pageCount={pageCount}
              onChange={setPage}
              summary={`Showing ${from} to ${to} of ${count(total)} ${copy.plural}`}
              className="px-2"
            />
          )}
        </div>
      </CampaignCard>
    </>
  );
}
