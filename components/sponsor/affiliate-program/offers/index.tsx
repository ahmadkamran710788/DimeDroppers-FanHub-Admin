"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import Button from "@/components/common/button";
import FilterChips from "@/components/common/filter-chips";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import LoadProblem from "@/components/sponsor/load-problem";
import { useAffiliateProgram } from "@/context/affiliate-program";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import OfferCard from "@/components/sponsor/affiliate-program/offers/offer-card";
import { ACTION_PRIMARY, EMPTY, PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import type { CountedPage, Offer, OfferStatus } from "@/utils/types/affiliate-program";

const PAGE_SIZE = 25;
type OfferFilter = "all" | OfferStatus;
const FILTERS: { value: OfferFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "PUBLISHED", label: "Live" },
  { value: "DRAFT", label: "Draft" },
  { value: "PAUSED", label: "Paused" },
  { value: "EXPIRED", label: "Ended" },
  { value: "ARCHIVED", label: "Archived" },
];

// Offers tab: the merchant's offers by status, and New offer (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.4).
// Creating an offer is free; the commission is owed only on credited card purchases.
export default function AffiliateOffers() {
  const router = useRouter();
  const { readOnly } = useAffiliateProgram();
  const [filter, setFilter] = useState<OfferFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useDebouncedValue(search.trim());
  const list = useAffiliateGet<CountedPage<Offer, OfferStatus>>(routes.api.merchantOffers, {
    page,
    limit: PAGE_SIZE,
    status: filter.toLowerCase(),
    search: query || undefined,
  });

  const counts = list.view?.counts ?? {};
  const total = Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0);
  const options = FILTERS.map((f) => ({
    value: f.value,
    label: `${f.label} · ${f.value === "all" ? total : counts[f.value] ?? 0}`,
  }));
  const view = list.view;

  return (
    <section aria-label="Offers" className={PANEL}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className={PANEL_TITLE}>Offers</h3>
          <p className="mt-1 text-[15px] text-[#bdbdbd]">
            Once an offer is published, fans who pay with a linked card at its stores earn it automatically.
          </p>
        </div>
        {!readOnly && (
          <Button
            label="New offer"
            icon={<Plus className="size-4" strokeWidth={2.4} />}
            onClick={() => router.push(routes.ui.sponsor.affiliateNewOffer)}
            className={ACTION_PRIMARY}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <FilterChips
          variant="pill"
          ariaLabel="Filter offers by status"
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
          placeholder="Search title or product"
          aria-label="Search offers"
          className="flex-1 min-w-[min(200px,100%)] max-w-[360px]"
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load your offers: ${list.error}`} onRetry={list.reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>
          {total === 0 ? "No offers yet. Create one to give fans a reason to visit." : "No offers in this view."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}
    </section>
  );
}
