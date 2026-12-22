"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import FiltersPopover from "@/components/common/filters-popover";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import Tabs from "@/components/common/tabs";
import { startDirect } from "@/components/organization/messages/chat-api";
import type { GameRequestConfig } from "@/components/organization/requests/config";
import RequestsTable, { STATUS_LABEL, teamLabel } from "@/components/organization/requests/requests-table";
import ReviewRequestModal, { type ReviewAction } from "@/components/organization/requests/review-request-modal";
import { fetchGameTeamId, useRequestContext } from "@/components/organization/requests/use-request-context";
import apiCall, { backendFetch } from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { GameRequest, GameRequestStatus, GameRequestsResponse } from "@/utils/types/game-request";

const STATUSES = ["PENDING", "ACCEPTED", "REJECTED"] as const satisfies readonly GameRequestStatus[];

const PAGE_SIZE = 10;

// The list API filters by status only, so the open tab is loaded whole (100 a call, up to 2,000) and
// searched, filtered, sorted and paged here.
const LOAD_LIMIT = 100;
const MAX_LOADS = 20;

type Timing = "" | "upcoming" | "past";

interface Filters {
  team: string;
  timing: Timing;
}

const NO_FILTERS: Filters = { team: "", timing: "" };

const TIMING_OPTIONS = [
  { label: "All games", value: "" },
  { label: "Upcoming games", value: "upcoming" },
  { label: "Past games", value: "past" },
];

const filterCount = (f: Filters) => (f.team ? 1 : 0) + (f.timing ? 1 : 0);

// The game's real start, to tell upcoming from past.
const gameTime = (r: GameRequest) => new Date(r.game.utcTime || r.game.start).getTime();

interface TabLoad {
  items: GameRequest[];
  total: number;
  pendingCount: number;
}

async function loadTab(endpoint: string, status: GameRequestStatus): Promise<TabLoad | null> {
  const load: TabLoad = { items: [], total: 0, pendingCount: 0 };
  for (let page = 1; page <= MAX_LOADS; page++) {
    const result = await apiCall<GameRequestsResponse>({ endpoint, method: "GET", data: { status, page, limit: LOAD_LIMIT } });
    const body = result.success ? result.data?.data?.[0] : undefined;
    if (!body) return page === 1 ? null : load;
    load.items.push(...body.items);
    load.total = body.pagination.total;
    load.pendingCount = body.pendingCount;
    if (body.pagination.isLast || page >= body.pagination.totalPages) break;
  }
  return load;
}

// Another tab's total for its label, e.g. "Approved (8)". Silent: a failure only leaves the count off.
async function countTab(endpoint: string, status: GameRequestStatus): Promise<number | undefined> {
  try {
    const res = await backendFetch(`${endpoint}?status=${status}&page=1&limit=1`, { cache: "no-store" });
    if (!res.ok) return undefined;
    return ((await res.json()) as GameRequestsResponse).data?.[0]?.pagination?.total;
  } catch {
    return undefined;
  }
}

// Pending: newest request first (Figma 4.1). Approved / rejected: upcoming games soonest first, then past
// games latest first.
function sortRows(rows: GameRequest[], status: GameRequestStatus, now: number) {
  if (status === "PENDING") return [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return [...rows].sort((a, b) => {
    const ta = gameTime(a);
    const tb = gameTime(b);
    const pastA = ta < now;
    const pastB = tb < now;
    if (pastA !== pastB) return pastA ? 1 : -1;
    return pastA ? tb - ta : ta - tb;
  });
}

function matches(r: GameRequest, query: string, filters: Filters, now: number) {
  if (filters.team && teamLabel(r.game) !== filters.team) return false;
  if (filters.timing === "upcoming" && gameTime(r) < now) return false;
  if (filters.timing === "past" && gameTime(r) >= now) return false;
  if (!query) return true;
  return [r.fan.name, r.fan.email, r.game.title, r.game.opponent, teamLabel(r.game)].some((v) => v?.toLowerCase().includes(query));
}

interface GameRequestsProps {
  config: GameRequestConfig;
}

// Per-game request queue (Figma 1019:4731, 1020:5254, 1020:5626): a fan asks to be a game's official scorekeeper / videographer; the
// org approves or rejects, and can revoke an approval until the game goes live. Shared by both roles — only
// `config` differs.
export default function GameRequests({ config }: GameRequestsProps) {
  const router = useRouter();
  const [tab, setTab] = useState<GameRequestStatus>("PENDING");
  const [rows, setRows] = useState<GameRequest[]>([]);
  const [loadedAt, setLoadedAt] = useState(0);
  const [counts, setCounts] = useState<Partial<Record<GameRequestStatus, number>>>({});
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [draft, setDraft] = useState<Filters>(NO_FILTERS);
  const [page, setPage] = useState(1);

  const [target, setTarget] = useState<GameRequest | null>(null);
  const [action, setAction] = useState<ReviewAction>("accept");
  const messaging = useRef(false);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    loadTab(config.endpoints.list, tab).then((load) => {
      if (cancelled) return;
      setRows(load?.items ?? []);
      setLoadedAt(Date.now());
      if (load) setCounts((c) => ({ ...c, [tab]: load.total, PENDING: load.pendingCount }));
      setLoading(false);
    });
    // Every response carries the pending count, so only the third tab needs its own call.
    STATUSES.filter((s) => s !== tab && s !== "PENDING").forEach((s) =>
      countTab(config.endpoints.list, s).then((n) => {
        if (!cancelled && n !== undefined) setCounts((c) => ({ ...c, [s]: n }));
      })
    );
    return () => {
      cancelled = true;
    };
  }, [config.endpoints.list, tab, refreshKey]);

  const query = search.trim().toLowerCase();
  const filtered = useMemo(
    () => sortRows(rows.filter((r) => matches(r, query, filters, loadedAt)), tab, loadedAt),
    [rows, query, filters, tab, loadedAt]
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // After an approval empties the last page, show the one before it.
  const shownPage = Math.min(page, pageCount);
  const visible = useMemo(() => filtered.slice((shownPage - 1) * PAGE_SIZE, shownPage * PAGE_SIZE), [filtered, shownPage]);
  const context = useRequestContext(visible, config);

  const teamOptions = useMemo(
    () => [
      { label: "All teams", value: "" },
      ...[...new Set(rows.map((r) => teamLabel(r.game)).filter(Boolean))].sort().map((t) => ({ label: t, value: t })),
    ],
    [rows]
  );
  const preview = rows.filter((r) => matches(r, query, draft, loadedAt)).length;

  const review = (request: GameRequest, next: ReviewAction) => {
    setAction(next);
    setTarget(request);
  };

  // Opens (or reopens) a direct chat with the fan under the game's team, then shows it in the Inbox. The
  // API only allows fans who are members or followers of that team; its message is toasted otherwise.
  const message = async (r: GameRequest) => {
    if (messaging.current) return;
    messaging.current = true;
    const teamId = context[r.id]?.teamId ?? (await fetchGameTeamId(r.game.id));
    if (!teamId) {
      toast.error("This game has no team, so there's no team chat to message the fan in.");
      messaging.current = false;
      return;
    }
    const conversation = await startDirect({ id: teamId, name: teamLabel(r.game), kind: "SCHOOL_TEAM" }, r.fan.id);
    messaging.current = false;
    if (conversation) router.push(routes.ui.inboxChat(conversation.id));
  };

  const role = config.role.toLowerCase();
  const emptyText =
    query || filterCount(filters) > 0
      ? "No requests match your search or filters."
      : tab === "PENDING"
        ? `No pending ${role} requests.`
        : tab === "ACCEPTED"
          ? `No approved ${role}s yet.`
          : "No rejected requests.";

  return (
    <section className="rounded-[8px] bg-[#ffffff0f] p-4 lg:p-6 flex flex-col gap-6 isolate">
      <Tabs
        tabs={STATUSES}
        active={tab}
        labels={STATUS_LABEL}
        counts={counts}
        // Figma's "Tab item": 38px tabs 6px under the 44px bar's top.
        size="panel"
        onChange={(t) => {
          setTab(t);
          setPage(1);
        }}
      />

      <div className="flex items-start gap-4 lg:gap-6">
        <SearchInput
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="flex-1"
        />
        <FiltersPopover
          activeCount={filterCount(filters)}
          onOpen={() => setDraft(filters)}
          onClear={() => setDraft(NO_FILTERS)}
          onCancel={() => setDraft(filters)}
          applyLabel={`Show ${preview} ${preview === 1 ? "request" : "requests"}`}
          onApply={() => {
            setFilters(draft);
            setPage(1);
          }}
        >
          <Select
            label="Team"
            name="filterTeam"
            value={draft.team}
            onChange={(e) => setDraft((d) => ({ ...d, team: e.target.value }))}
            options={teamOptions}
            labelClassName="text-white leading-6"
          />
          <Select
            label="Game date"
            name="filterTiming"
            value={draft.timing}
            onChange={(e) => setDraft((d) => ({ ...d, timing: e.target.value as Timing }))}
            options={TIMING_OPTIONS}
            labelClassName="text-white leading-6"
          />
        </FiltersPopover>
      </div>

      <RequestsTable
        config={config}
        status={tab}
        rows={visible}
        context={context}
        loading={loading}
        emptyText={emptyText}
        page={shownPage}
        pageCount={pageCount}
        total={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        onApprove={(r) => review(r, "accept")}
        onReject={(r) => review(r, "reject")}
        onRevoke={(r) => review(r, "revoke")}
        onMessage={message}
        onViewProfile={() => toast("Fan profiles are coming soon.")}
        // An approved videographer's clips are in Media (no per-game view there yet); otherwise the game itself.
        onOpen={(r) =>
          router.push(config.role === "Videographer" && r.status === "ACCEPTED" ? routes.ui.media : routes.ui.editGame(r.game.id))
        }
      />

      <ReviewRequestModal config={config} target={target} action={action} onClose={() => setTarget(null)} onDone={refresh} />
    </section>
  );
}
