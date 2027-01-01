"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import FilterDropdown from "@/components/common/filter-dropdown";
import FiltersPopover from "@/components/common/filters-popover";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import StatusPill from "@/components/common/status-pill";
import { CHIP_TEXT, gameName, gameShortDay, plural } from "@/components/organization/buy-tickets/data";
import OrderReceiptModal from "@/components/organization/buy-tickets/order-receipt-modal";
import { ORDER_STATUS } from "@/components/organization/buy-tickets/order-status";
import { useTicketOrders } from "@/components/organization/buy-tickets/use-ticket-orders";
import { cn } from "@/utils/cn";
import { formatMoney } from "@/utils/helper";
import type { TicketCampaign, TicketOrder, TicketOrderStatus } from "@/utils/types/tickets";

const PAGE_SIZE = 10;
// Wait this long after the last keystroke before searching the API.
const SEARCH_DELAY_MS = 300;
// Ticket lines shown in a row before "+N more".
const LINES_SHOWN = 2;

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Paid", value: "PAID" },
  { label: "Pending", value: "PENDING" },
  { label: "Failed", value: "FAILED" },
  { label: "Cancelled", value: "CANCELLED" },
];

interface Filters {
  campaignId: string;
  scheduleEventId: string;
}

const NO_FILTERS: Filters = { campaignId: "", scheduleEventId: "" };

// Figma 10.1b's popover labels: white Inter Medium 16/24.
const FILTER_LABEL = "text-white leading-6";

// Figma 10.2 at its 1072px table: Buyer 236, Tickets 448, Total 120, Status 120, Date 148. Buyer and Tickets share any
// other width in that ratio; narrower, they shrink to their minimums and then the table scrolls sideways.
const COLUMNS = "grid grid-cols-[minmax(180px,236fr)_minmax(232px,448fr)_120px_120px_148px] min-w-[800px]";
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
// Figma's header labels: Inter Medium 14/16 at 70%.
const HEAD = "py-3 px-2 text-sm font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// "1× Duo pack · vs Sparks, Dec 17".
const lineText = (l: TicketOrder["lines"][number]) =>
  `${l.quantity}× ${l.titleSnapshot}${l.scheduleEvent ? ` · ${gameName(l.scheduleEvent)}, ${gameShortDay(l.scheduleEvent)}` : ""}`;

interface OrdersTabProps {
  // For the Campaign and Game filters.
  campaigns: TicketCampaign[];
}

// Figma 10.2 Orders: every ticket order, newest first, searched, filtered and paged by the API. A row opens its
// Order details (10.2b).
export default function OrdersTab({ campaigns }: OrdersTabProps) {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | TicketOrderStatus>("");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [draft, setDraft] = useState<Filters>(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<TicketOrder | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { orders, total, loading } = useTicketOrders({ page, limit: PAGE_SIZE, search, status, ...filters });
  // How many orders the popover's choices would show, for its "Show n orders".
  const { total: draftTotal } = useTicketOrders({ page: 1, limit: 1, search, status, ...draft });

  const campaignOptions = useMemo(
    () => [{ label: "All campaigns", value: "" }, ...campaigns.map((c) => ({ label: c.title, value: c.id }))],
    [campaigns]
  );
  // Every game any campaign sells for, once each, by date.
  const gameOptions = useMemo(() => {
    const games = new Map(campaigns.flatMap((c) => c.games).map((g) => [g.id, g]));
    return [
      { label: "All games", value: "" },
      ...[...games.values()]
        .sort((a, b) => a.start.localeCompare(b.start))
        .map((g) => ({ label: `${gameName(g)} · ${gameShortDay(g)}`, value: g.id })),
    ];
  }, [campaigns]);

  const onSearch = (value: string) => {
    setQuery(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setSearch(value.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
  };

  const activeFilters = Object.values(filters).filter(Boolean).length;
  const filtered = !!search || !!status || activeFilters > 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
        <SearchInput
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search by name or email"
          aria-label="Search orders"
          className="md:flex-1 min-w-0"
        />
        <div className="flex flex-wrap items-start gap-4 md:gap-6">
          <FilterDropdown
            label="All statuses"
            variant="glass"
            icon={<Image src="/icons/icon-filter-status-24.svg" alt="" width={24} height={24} className="size-6 shrink-0" />}
            options={STATUS_OPTIONS}
            value={status}
            clearable={false}
            align="right"
            onChange={(v) => {
              setStatus(v as "" | TicketOrderStatus);
              setPage(1);
            }}
          />
          <FiltersPopover
            activeCount={activeFilters}
            openStroke="white"
            onOpen={() => setDraft(filters)}
            onClear={() => setDraft(NO_FILTERS)}
            onCancel={() => setDraft(filters)}
            applyLabel={`Show ${plural(draftTotal, "order")}`}
            onApply={() => {
              setFilters(draft);
              setPage(1);
            }}
          >
            <Select
              label="Campaign"
              labelClassName={FILTER_LABEL}
              name="filter-campaign"
              value={draft.campaignId}
              onChange={(e) => setDraft((d) => ({ ...d, campaignId: e.target.value }))}
              options={campaignOptions}
            />
            <Select
              label="Game"
              labelClassName={FILTER_LABEL}
              name="filter-game"
              value={draft.scheduleEventId}
              onChange={(e) => setDraft((d) => ({ ...d, scheduleEventId: e.target.value }))}
              options={gameOptions}
            />
          </FiltersPopover>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="overflow-x-auto" data-stack="wide">
          <div className={COLUMNS} data-table>
            <div data-head className={cn("col-span-full grid grid-cols-subgrid h-10 bg-[#ffffff14]", RULE)}>
              <span className={cn(HEAD, "pl-4")}>Buyer</span>
              <span className={HEAD}>Tickets</span>
              {/* Figma right-aligns Total 32px short of its column's end. */}
              <span className={cn(HEAD, "pr-8 text-right")}>Total</span>
              <span className={HEAD}>Status</span>
              <span className={cn(HEAD, "pr-4")}>Date</span>
            </div>

            {loading ? (
              <div className="col-span-full flex justify-center py-12">
                <Loader />
              </div>
            ) : orders.length === 0 ? (
              <p className="col-span-full py-12 text-center text-sm text-white/40">
                {filtered ? "No orders match your filters." : "No orders yet."}
              </p>
            ) : (
              orders.map((o) => {
                const chip = ORDER_STATUS[o.status];
                return (
                  // A clickable row (opens the order), not an action button.
                  <button
                    key={o.id}
                    type="button"
                    data-row
                    onClick={() => setOpen(o)}
                    aria-label={`Order details for ${o.holderName || "Guest"}`}
                    className={cn(
                      "col-span-full grid grid-cols-subgrid items-center text-left cursor-pointer bg-[#ffffff0a] hover:bg-[#ffffff14] transition-colors",
                      RULE
                    )}
                  >
                    {/* BUYER */}
                    <span data-main className="min-w-0 pl-4 pr-2 py-4 flex flex-col gap-1">
                      <span className="text-base font-semibold leading-6 text-white truncate">{o.holderName || "Guest"}</span>
                      <span className="text-sm leading-[19px] text-[#ffffff99] truncate">{o.holderEmail || "—"}</span>
                    </span>
                    {/* TICKETS */}
                    <span data-label="Tickets" data-wide className="min-w-0 px-2 py-4 flex flex-col gap-1 text-sm leading-5">
                      {o.lines.length === 0 && <span className="text-[#ffffff99]">—</span>}
                      {o.lines.slice(0, LINES_SHOWN).map((l) => (
                        <span key={l.id} className="text-white truncate" title={lineText(l)}>
                          {lineText(l)}
                        </span>
                      ))}
                      {o.lines.length > LINES_SHOWN && (
                        <span className="text-[#ffffff99]">{`+${o.lines.length - LINES_SHOWN} more`}</span>
                      )}
                    </span>
                    {/* TOTAL */}
                    <span data-label="Total" className="pl-2 pr-8 py-4 flex flex-col items-end @max-[800px]/stack:items-start gap-1 text-right">
                      <span className="text-base font-semibold leading-6 text-white whitespace-nowrap">{formatMoney(o.total)}</span>
                      {o.dimesDiscount > 0 && (
                        <span className="text-sm leading-[19px] text-[#ffffff99] whitespace-nowrap">
                          {`−${formatMoney(o.dimesDiscount)} Dimes`}
                        </span>
                      )}
                    </span>
                    {/* STATUS */}
                    <span data-label="Status" className="px-2 py-4 flex">
                      <StatusPill label={chip.label} color={chip.color} textClassName={cn(CHIP_TEXT, chip.text)} />
                    </span>
                    {/* DATE */}
                    <span data-label="Date" className="pl-2 pr-4 py-4 text-sm leading-5 text-white whitespace-nowrap">
                      {fmtDate(o.paidAt ?? o.createdAt)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
        {!loading && total > 0 && (
          <Pagination
            page={page}
            pageCount={pageCount}
            onChange={setPage}
            summary={`Showing ${from} to ${to} of ${total} orders`}
            className="px-2"
          />
        )}
      </div>

      {open && <OrderReceiptModal order={open} onClose={() => setOpen(null)} />}
    </>
  );
}
