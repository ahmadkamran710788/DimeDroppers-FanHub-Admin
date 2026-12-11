"use client";

import { useState } from "react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import SearchInput from "@/components/common/search-input";
import { HINT } from "@/components/sponsor/styles";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import OrgRow from "@/components/sponsor/affiliate-program/offers/offer-form/org-row";
import { STORE_ORGS_PAGE, type StoreOrgs } from "@/components/sponsor/affiliate-program/offers/offer-form/use-store-orgs";
import { LABEL } from "@/components/sponsor/affiliate-program/styles";
import type { OrgSearchItem, OrgSearchPage } from "@/utils/types/affiliate-program";

// Results shown for a name; more of the name narrows them.
const SEARCH_LIMIT = 10;
const LINK = "inline text-[13px] font-normal text-[#c9b8ff] underline hover:text-white";
const ERROR = "text-[13px] text-[#ff9a9a]";

// What the pane shows: one ticked store's nearby organizations, or a search of every organization.
export type OrgPaneSource =
  | {
      kind: "store";
      storeId: string;
      name: string;
      // "Lakeland, FL".
      place?: string;
      // The store has a map pin, so organizations near it can be found.
      pinned: boolean;
      // Its nearby organizations; left out while the first page loads.
      orgs?: StoreOrgs;
    }
  | { kind: "any" };

interface OrgPaneProps {
  id: string;
  // Null until a store is ticked or "Any organization" is clicked.
  source: OrgPaneSource | null;
  // The organizations ticked on the offer (schoolIds).
  value: string[];
  // The offer has the most organizations allowed: rows not ticked can't be ticked.
  full: boolean;
  onPick: (org: OrgSearchItem, checked: boolean) => void;
  onRetry: (storeId: string) => void;
  onMore: (storeId: string) => void;
  // Switches the pane to the search of every organization.
  onSearchAll: () => void;
}

// Right of the offer form's store cards: the organizations of the card opened on the left. For a store, those within
// 25 miles, nearest first, 10 at a time (Show more), and the search box narrows them by name or city on the server;
// for "Any organization", a search of every organization (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.1, §2.3).
export default function OrgPane({ id, source, value, full, onPick, onRetry, onMore, onSearchAll }: OrgPaneProps) {
  // The text stays when another card is opened, so the same name can be looked for near each store.
  const [text, setText] = useState("");
  const query = useDebouncedValue(text.trim());
  const store = source?.kind === "store" ? source : null;
  const searching = Boolean(query) && (source?.kind === "any" || Boolean(store?.pinned));
  const list = useAffiliateGet<OrgSearchPage>(
    searching ? routes.api.merchantOrganizations : null,
    searching
      ? {
          search: query,
          brandLocationIds: store?.storeId,
          sort: store ? "NEAREST" : undefined,
          page: 1,
          limit: SEARCH_LIMIT,
        }
      : undefined
  );

  const rows = (items: OrgSearchItem[]) =>
    items.map((org) => (
      <OrgRow
        key={org.schoolId}
        idPrefix={`offer-pane-${store?.storeId ?? "any"}-org`}
        org={org}
        checked={value.includes(org.schoolId)}
        full={full}
        onChange={(checked) => onPick(org, checked)}
      />
    ));
  const searchAll = <Button variant="text" size="sm" label="Search all organizations" onClick={onSearchAll} className={LINK} />;

  let title = "";
  let subtitle = "";
  let body: React.ReactNode;
  if (!source) {
    body = (
      <div className="flex flex-1 flex-col items-center justify-center gap-1 px-4 py-10 text-center">
        <p className="text-[15px] text-[#d4d4d4]">Tick a store to see the organizations near it.</p>
        <p className={HINT}>Or {searchAll} by name or city.</p>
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
      <p className={HINT}>
        {store ? "No organization near this store matches that." : "No organization matches that name."}
      </p>
    ) : (
      <>
        {rows(items)}
        {total > items.length && (
          <p className={cn(HINT, "pt-1")}>
            Showing the first {items.length} of {total.toLocaleString("en-US")}. Type more of the name to narrow it.
          </p>
        )}
      </>
    );
  } else if (!store) {
    body = <p className={HINT}>Type a name or city to find an organization anywhere.</p>;
  } else if (!store.pinned) {
    body = (
      <p className={HINT}>
        This store has no map pin yet, so the organizations near it can&apos;t be found. {searchAll} by name instead.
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
    body = <p className={HINT}>No organization within 25 miles of this store. {searchAll} by name instead.</p>;
  } else {
    const orgs = store.orgs;
    const remaining = Math.max(0, orgs.total - (orgs.items?.length ?? 0));
    body = (
      <>
        {rows(orgs.items ?? [])}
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

  if (store) {
    title = `Near ${store.name}`;
    const count = store.orgs?.items
      ? `${store.orgs.total.toLocaleString("en-US")} within 25 miles, nearest first`
      : "Within 25 miles, nearest first";
    subtitle = [store.place, store.pinned ? count : null].filter(Boolean).join(" · ");
  } else if (source) {
    title = "All organizations";
    subtitle = "Search by name or city, anywhere";
  }
  const canSearch = source?.kind === "any" || Boolean(store?.pinned);

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className={LABEL}>Organizations</p>
      <div
        id={id}
        role="region"
        aria-label={title || "Organizations"}
        className="flex min-h-[320px] flex-col rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] xl:h-[536px]"
      >
        {source && (
          <div className="flex flex-col gap-3 border-b border-[#1f1f1f] px-4 pb-3 pt-4">
            <div className="flex flex-col gap-0.5">
              <p className="text-[17px] font-semibold leading-snug text-white">{title}</p>
              {subtitle && <p className={HINT}>{subtitle}</p>}
            </div>
            {canSearch && (
              <SearchInput
                id={`${id}-search`}
                variant="dark"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={store ? "Filter by name or city" : "Search by name or city"}
                aria-label={store ? `Filter the organizations near ${store.name}` : "Search all organizations"}
              />
            )}
          </div>
        )}
        <div className="flex max-h-[440px] flex-1 flex-col gap-1 overflow-y-auto px-4 py-3 xl:max-h-none">{body}</div>
      </div>
    </div>
  );
}
