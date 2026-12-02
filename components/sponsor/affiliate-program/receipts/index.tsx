"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import FilterChips from "@/components/common/filter-chips";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import LoadProblem from "@/components/sponsor/load-problem";
import { useAffiliateProgram } from "@/context/affiliate-program";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import ReceiptRow from "@/components/sponsor/affiliate-program/receipts/receipt-row";
import ReceiptModal from "@/components/sponsor/affiliate-program/receipts/receipt-modal";
import {
  FLAG_FILTERS,
  RECEIPT_GRID,
  RECEIPT_TABS,
  SORTS,
  type ReceiptFlag,
} from "@/components/sponsor/affiliate-program/receipts/data";
import { EMPTY, PANEL, PANEL_TITLE, SELECT } from "@/components/sponsor/affiliate-program/styles";
import type {
  CountedPage,
  MerchantAssociationStatus,
  MerchantLocationList,
  MerchantOrganizationRow,
  MerchantReceiptRow,
  Offer,
  OfferStatus,
  ReceiptTab,
} from "@/utils/types/affiliate-program";

const PAGE_SIZE = 25;
const COLUMNS = ["PURCHASE", "FAN", "OFFER", "STORE", "ORGANIZATION", "TOTAL", "STATUS"];

interface AffiliateReceiptsProps {
  // ?receipt=<id>: that receipt's popup is open (e.g. from a statement entry).
  openId?: string;
}

// Receipts tab: the fans' receipts to review, by tab with counts, filters and sort; a receipt opens in a popup
// with its photo and the decision (FANHUB_MERCHANT_RECEIPTS_FRONTEND.md §2). Approval is what makes commission
// owed; nothing here is a payment.
export default function AffiliateReceipts({ openId }: AffiliateReceiptsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { refreshToReview } = useAffiliateProgram();
  const [tab, setTab] = useState<ReceiptTab>("TO_REVIEW");
  const [offerId, setOfferId] = useState("");
  const [storeId, setStoreId] = useState("");
  const [schoolId, setSchoolId] = useState("");
  const [flags, setFlags] = useState<ReceiptFlag[]>([]);
  const [sort, setSort] = useState("oldest");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [opened, setOpened] = useState<string | null>(openId ?? null);
  const query = useDebouncedValue(search.trim());

  const list = useAffiliateGet<CountedPage<MerchantReceiptRow, ReceiptTab>>(routes.api.merchantReceipts, {
    tab: tab.toLowerCase(),
    sort,
    offerId: offerId || undefined,
    sponsorLocationId: storeId || undefined,
    schoolId: schoolId || undefined,
    risk: flags.includes("risk") ? "true" : undefined,
    overdue: flags.includes("overdue") ? "true" : undefined,
    search: query || undefined,
    page,
    limit: PAGE_SIZE,
  });
  // The filters' choices: every offer, store and organization link (up to the API's page cap).
  const offers = useAffiliateGet<CountedPage<Offer, OfferStatus>>(routes.api.merchantOffers, { page: 1, limit: 100 });
  const stores = useAffiliateGet<MerchantLocationList>(routes.api.merchantLocations, { page: 1, limit: 100 });
  const links = useAffiliateGet<CountedPage<MerchantOrganizationRow, MerchantAssociationStatus>>(
    routes.api.merchantAssociations,
    { page: 1, limit: 100 }
  );

  const filter = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  function open(id: string | null) {
    setOpened(id);
    // Keep the address in step, so the popup can be linked to and Back closes it.
    router.replace(id ? routes.ui.sponsor.affiliateReceipt(id) : pathname, { scroll: false });
  }

  const counts = list.view?.counts ?? {};
  const view = list.view;
  const schools = new Map((links.view?.items ?? []).map((l) => [l.organization.schoolId, l.organization.name]));

  return (
    <section aria-label="Receipts" className={PANEL}>
      <div>
        <h3 className={PANEL_TITLE}>Receipts</h3>
        <p className="mt-1 text-[15px] text-[#bdbdbd]">
          Review each receipt within 7 days. Approving one makes commission owed on its amount before tax and tip;
          nothing is approved automatically.
        </p>
      </div>

      <FilterChips
        variant="pill"
        ariaLabel="Receipts by stage"
        options={RECEIPT_TABS.map((t) => ({ value: t.value, label: `${t.label} · ${counts[t.value] ?? 0}` }))}
        value={tab}
        onChange={filter(setTab)}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Select
          label="Offer"
          name="receipts-offer"
          value={offerId}
          onChange={(e) => filter(setOfferId)(e.target.value)}
          options={[
            { value: "", label: "All offers" },
            ...(offers.view?.items ?? []).map((o) => ({ value: o.id, label: (o.live ?? o.draft)?.title ?? "Offer" })),
          ]}
          variant="dark"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
        <Select
          label="Store"
          name="receipts-store"
          value={storeId}
          onChange={(e) => filter(setStoreId)(e.target.value)}
          options={[
            { value: "", label: "All stores" },
            ...(stores.view?.items ?? []).map((s) => ({ value: s.id, label: s.name || s.city || "Store" })),
          ]}
          variant="dark"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
        <Select
          label="Organization"
          name="receipts-school"
          value={schoolId}
          onChange={(e) => filter(setSchoolId)(e.target.value)}
          options={[
            { value: "", label: "All organizations" },
            ...[...schools].map(([id, name]) => ({ value: id, label: name ?? "Organization" })),
          ]}
          variant="dark"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
        <Select
          label="Sort"
          name="receipts-sort"
          value={sort}
          onChange={(e) => filter(setSort)(e.target.value)}
          options={SORTS}
          variant="dark"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <FilterChips
          multiple
          variant="pill"
          ariaLabel="Only"
          options={FLAG_FILTERS}
          value={flags}
          onChange={filter(setFlags)}
        />
        <SearchInput
          variant="dark"
          value={search}
          onChange={(e) => filter(setSearch)(e.target.value)}
          placeholder="Receipt number"
          aria-label="Search by receipt number"
          className="flex-1 min-w-[200px] max-w-[320px]"
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load the receipts: ${list.error}`} onRetry={list.reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>{tab === "TO_REVIEW" ? "Nothing to review right now." : "No receipts in this view."}</p>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[980px] flex flex-col gap-2">
            <div className={cn(RECEIPT_GRID, "px-3.5 text-xs font-bold tracking-[1px] text-[#a8a8a8]")}>
              {COLUMNS.map((column) => (
                <span key={column} className={cn(column === "TOTAL" && "text-right")}>
                  {column}
                </span>
              ))}
            </div>
            {view.items.map((receipt) => (
              <ReceiptRow key={receipt.id} receipt={receipt} onOpen={() => open(receipt.id)} />
            ))}
          </div>
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}

      {opened && (
        <ReceiptModal
          claimId={opened}
          onClose={() => open(null)}
          onChanged={() => {
            list.reload();
            refreshToReview();
          }}
        />
      )}
    </section>
  );
}
