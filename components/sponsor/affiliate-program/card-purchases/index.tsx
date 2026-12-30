"use client";

import { useState } from "react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { plural } from "@/utils/helper";
import Button from "@/components/common/button";
import FilterChips from "@/components/common/filter-chips";
import Input from "@/components/common/input";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import Select from "@/components/common/select";
import LoadProblem from "@/components/sponsor/load-problem";
import { HINT } from "@/components/sponsor/styles";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import PurchaseRow from "@/components/sponsor/affiliate-program/card-purchases/purchase-row";
import {
  COLUMNS,
  GRID,
  PAGE_SIZE,
  STATUS_FILTERS,
  dayEndIso,
  dayStartIso,
  type StatusFilter,
} from "@/components/sponsor/affiliate-program/card-purchases/data";
import { EMPTY, INPUT, LABEL, PANEL, PANEL_TITLE, SELECT } from "@/components/sponsor/affiliate-program/styles";
import type { CardPurchasePage, MerchantLocationList } from "@/utils/types/affiliate-program";

// Native date pickers with light icons on the dark field (as on the offer form).
const PICKER = cn(INPUT, "[color-scheme:dark]");

// Card purchases tab (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §6), in place of Receipts since 9 Dec 2026: every
// purchase fans made with a linked card at the merchant's stores, newest first, by status, store and dates, with
// the totals for the filter. The commission and cashback are recorded by the backend; nothing here to review.
export default function AffiliateCardPurchases() {
  const [status, setStatus] = useState<StatusFilter>("");
  const [storeId, setStoreId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  // Every store, switched off ones too: a purchase may be from before a store was switched off.
  const stores = useAffiliateGet<MerchantLocationList>(routes.api.merchantLocations, { page: 1, limit: 100 });
  const badRange = Boolean(from && to && from > to);
  // Empty filters are left out (the API refuses empty values); a reversed range isn't sent until it's fixed.
  const list = useAffiliateGet<CardPurchasePage>(routes.api.merchantCardPurchases, {
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
    sponsorLocationId: storeId || undefined,
    from: from && !badRange ? dayStartIso(from) : undefined,
    to: to && !badRange ? dayEndIso(to) : undefined,
  });

  const filtered = Boolean(status || storeId || from || to);
  const clear = () => {
    setStatus("");
    setStoreId("");
    setFrom("");
    setTo("");
    setPage(1);
  };
  // A filter change starts again from the first page.
  const filter =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  const view = list.view;
  const storeOptions = [
    { value: "", label: "All stores" },
    ...(stores.view?.items ?? []).map((s) => ({
      value: s.id,
      label: [s.name || "Unnamed store", s.city].filter(Boolean).join(" · "),
    })),
  ];

  return (
    <section aria-label="Card purchases" className={PANEL}>
      <div>
        <h3 className={PANEL_TITLE}>Card purchases</h3>
        <p className="mt-1 text-[15px] text-[#bdbdbd]">
          Purchases fans made at your stores with a card linked in the Fan Hub app. Each one is recorded on its own:
          pending until the bank settles it (1–3 days), then credited to your offer with its commission and any
          cashback, or skipped with the reason.
        </p>
        <p className={cn(HINT, "mt-1")}>
          Commission and cashback are both calculated on the full card amount, including tax and tip. A refund
          reverses the commission; cashback already sent stays with the fan.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <FilterChips
          variant="pill"
          ariaLabel="Filter by status"
          options={STATUS_FILTERS}
          value={status}
          onChange={filter(setStatus)}
        />
        <div className="flex flex-wrap items-end gap-3">
          <Select
            label="Store"
            name="card-purchases-store"
            value={storeId}
            onChange={(e) => filter(setStoreId)(e.target.value)}
            options={storeOptions}
            disabled={stores.loading}
            variant="dark"
            className="w-[260px]"
            labelClassName={LABEL}
            selectClassName={SELECT}
          />
          <Input
            label="From"
            name="card-purchases-from"
            type="date"
            value={from}
            onChange={(e) => filter(setFrom)(e.target.value)}
            variant="dark"
            className="w-[180px]"
            labelClassName={LABEL}
            inputClassName={PICKER}
          />
          <Input
            label="To"
            name="card-purchases-to"
            type="date"
            value={to}
            onChange={(e) => filter(setTo)(e.target.value)}
            error={badRange ? "Pick a day on or after From" : undefined}
            variant="dark"
            className="w-[180px]"
            labelClassName={LABEL}
            inputClassName={PICKER}
          />
          {filtered && <Button variant="text" size="sm" label="Clear filters" onClick={clear} className="mb-3" />}
        </div>
      </div>

      {view && (
        <p className="text-[15px] text-[#d4d4d4]">
          {plural(view.summary.purchaseCount, "purchase")} · {formatCents(view.summary.amountCents)}
          {view.summary.refundedCents > 0 && ` · ${formatCents(view.summary.refundedCents)} refunded`}
        </p>
      )}

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load the card purchases: ${list.error}`} onRetry={list.reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>
          {filtered
            ? "No card purchases match these filters."
            : "No card purchases yet. They show here once fans pay with a linked card at a store that takes part."}
        </p>
      ) : (
        <div className="overflow-x-auto" data-stack="wide">
          <div className="flex flex-col gap-1.5" data-table>
            <div data-head className={cn(GRID, "px-3 text-xs font-bold tracking-[1px] text-[#a8a8a8]")}>
              {COLUMNS.map((column) => (
                <span key={column} className={cn((column === "AMOUNT" || column === "COMMISSION") && "text-right")}>
                  {column}
                </span>
              ))}
            </div>
            {view.items.map((purchase) => (
              <PurchaseRow key={purchase.id} purchase={purchase} />
            ))}
          </div>
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}
    </section>
  );
}
