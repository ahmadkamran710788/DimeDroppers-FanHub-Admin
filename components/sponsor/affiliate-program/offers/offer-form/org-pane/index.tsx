"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import SearchInput from "@/components/common/search-input";
import { HINT, HINT_LINK } from "@/components/sponsor/styles";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import OrgRow from "@/components/sponsor/affiliate-program/offers/offer-form/org-row";
import { STORE_ORGS_PAGE, type StoreOrgs } from "@/components/sponsor/affiliate-program/offers/offer-form/use-store-orgs";
import { LABEL } from "@/components/sponsor/affiliate-program/styles";
import type { OrgSearchItem, OrgSearchPage } from "@/utils/types/affiliate-program";

// Results shown for a name typed in the filter box; more of the name narrows them.
const SEARCH_LIMIT = 10;
const LINK = "inline text-[13px] font-normal text-[#c9b8ff] underline hover:text-white";
const ERROR = "text-[13px] text-[#ff9a9a]";

// The ticked store whose nearby organizations the pane shows.
export interface OrgPaneStore {
  storeId: string;
  name: string;
  // "Lakeland, FL".
  place?: string;
  // The store has a map pin, so organizations near it can be found.
  pinned: boolean;
  // Its nearby organizations; left out while the first page loads.
  orgs?: StoreOrgs;
}

interface OrgPaneProps {
  id: string;
  // Null until a store is ticked.
  store: OrgPaneStore | null;
  // The organizations ticked on the offer (schoolIds).
  value: string[];
  // The offer has the most organizations allowed: rows not ticked can't be ticked.
  full: boolean;
  // The other ticked store an organization is picked at, by name; undefined when it's free or picked here.
  pickedAt: (schoolId: string) => string | undefined;
  // Ticks or unticks an organization at this store.
  onPick: (org: OrgSearchItem, checked: boolean, storeId: string) => void;
  onRetry: (storeId: string) => void;
  onMore: (storeId: string) => void;
}

// Right of the offer form's store cards: the organizations near the store opened on the left, within 25 miles,
// nearest first, 10 at a time (Show more); the filter box narrows them by name or city on the server
// (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.3). One picked at another store is shown greyed, with that store's name.
export default function OrgPane({ id, store, value, full, pickedAt, onPick, onRetry, onMore }: OrgPaneProps) {
  // The text stays when another card is opened, so the same name can be looked for near each store.
  const [text, setText] = useState("");
  const query = useDebouncedValue(text.trim());
  const searching = Boolean(query) && Boolean(store?.pinned);
  const list = useAffiliateGet<OrgSearchPage>(
    searching ? routes.api.merchantOrganizations : null,
    searching && store
      ? { search: query, brandLocationIds: store.storeId, sort: "NEAREST", page: 1, limit: SEARCH_LIMIT }
      : undefined
  );

  const rows = (items: OrgSearchItem[], storeId: string) =>
    items.map((org) => {
      const elsewhere = value.includes(org.schoolId) ? pickedAt(org.schoolId) : undefined;
      return (
        <OrgRow
          key={org.schoolId}
          idPrefix={`offer-pane-${storeId}-org`}
          org={org}
          checked={value.includes(org.schoolId)}
          full={full}
          pickedAt={elsewhere}
          onChange={(checked) => onPick(org, checked, storeId)}
        />
      );
    });

  let body: React.ReactNode;
  if (!store) {
    body = (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
        <p className="text-[15px] text-[#d4d4d4]">Tick a store to see the organizations near it.</p>
      </div>
    );
  } else if (searching) {
    const items = list.view?.items ?? [];
    const total = list.view?.pagination.total ?? 0;
    body = list.loading ? (
      <Loader className="flex-1" />
    ) : !list.view ? (
      <p className={ERROR}>{list.error ?? "Couldn't search the organizations, please try again."}</p>
    ) : items.length === 0 ? (
      <p className={HINT}>No organization near this store matches that.</p>
    ) : (
      <>
        {rows(items, store.storeId)}
        {total > items.length && (
          <p className={cn(HINT, "pt-1")}>
            Showing the first {items.length} of {total.toLocaleString("en-US")}. Type more of the name to narrow it.
          </p>
        )}
      </>
    );
  } else if (!store.pinned) {
    body = (
      <p className={HINT}>
        This store has no map pin yet, so the organizations near it can&apos;t be found. Check its address on your{" "}
        <Link href={routes.ui.sponsor.profile} className={HINT_LINK}>
          Sponsor Profile
        </Link>
        .
      </p>
    );
  } else if (!store.orgs) {
    body = <Loader className="flex-1" />;
  } else if (!store.orgs.items) {
    body = (
      <p className={ERROR}>
        {store.orgs.error}{" "}
        <Button variant="text" size="sm" label="Try again" onClick={() => onRetry(store.storeId)} className={LINK} />
      </p>
    );
  } else if (store.orgs.items.length === 0) {
    body = <p className={HINT}>No organization within 25 miles of this store.</p>;
  } else {
    const orgs = store.orgs;
    const remaining = Math.max(0, orgs.total - (orgs.items?.length ?? 0));
    body = (
      <>
        {rows(orgs.items ?? [], store.storeId)}
        {orgs.moreError && <p className={ERROR}>{orgs.moreError}</p>}
        {remaining > 0 && (
          <Button
            variant="text"
            size="sm"
            label={
              orgs.loadingMore
                ? "Loading…"
                : `Show ${Math.min(STORE_ORGS_PAGE, remaining)} more (${remaining.toLocaleString("en-US")} left)`
            }
            onClick={() => onMore(store.storeId)}
            disabled={orgs.loadingMore}
            className={cn(LINK, "self-start")}
          />
        )}
      </>
    );
  }

  const title = store ? `Near ${store.name}` : "";
  const count = store?.orgs?.items
    ? `${store.orgs.total.toLocaleString("en-US")} within 25 miles, nearest first`
    : "Within 25 miles, nearest first";
  const subtitle = store ? [store.place, store.pinned ? count : null].filter(Boolean).join(" · ") : "";

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className={LABEL}>Organizations</p>
      <div
        id={id}
        role="region"
        aria-label={title || "Organizations"}
        className="flex min-h-[320px] flex-col rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] xl:h-[536px]"
      >
        {store && (
          <div className="flex flex-col gap-3 border-b border-[#1f1f1f] px-4 pb-3 pt-4">
            <div className="flex flex-col gap-0.5">
              <p className="text-[17px] font-semibold leading-snug text-white">{title}</p>
              {subtitle && <p className={HINT}>{subtitle}</p>}
            </div>
            {store.pinned && (
              <SearchInput
                id={`${id}-search`}
                variant="dark"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Filter by name or city"
                aria-label={`Filter the organizations near ${store.name}`}
              />
            )}
          </div>
        )}
        <div className="flex max-h-[440px] flex-1 flex-col gap-1 overflow-y-auto px-4 py-3 xl:max-h-none">{body}</div>
      </div>
    </div>
  );
}
