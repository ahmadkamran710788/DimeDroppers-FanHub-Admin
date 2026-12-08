"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { routes } from "@/utils/routes";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import type { OrgSearchItem, OrgSearchPage } from "@/utils/types/affiliate-program";

// Organizations loaded at first under a store, and by each Show more.
export const STORE_ORGS_PAGE = 10;

export interface StoreOrgs {
  // The store's nearest organizations loaded so far, nearest first; left out when the first page failed.
  items?: OrgSearchItem[];
  // All the organizations within the radius.
  total: number;
  // The last page loaded.
  page: number;
  error?: string;
  // Show more is loading the next page, or it failed.
  loadingMore?: boolean;
  moreError?: string;
}

const pageOf = (storeId: string, page: number) =>
  sponsorRequest<OrgSearchPage>("GET", routes.api.merchantOrganizations, {
    params: { brandLocationIds: storeId, sort: "NEAREST", page, limit: STORE_ORGS_PAGE },
  });

// The organizations within 25 miles (the API's default radius) of each ticked store, one search per store
// (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.3), a page of 10 at a time: an organization's nearStores only names the
// stores searched, so a search per store is how the form knows which store an organization is near. A store is
// asked once, so ticking it again shows what was loaded. `byStore` has no entry for a store still loading.
export function useStoreOrgs(storeIds: string[]) {
  const [byStore, setByStore] = useState<Record<string, StoreOrgs>>({});
  const [retries, setRetries] = useState(0);
  // Stores asked already (loaded, failed or on their way), so a re-render doesn't ask again.
  const asked = useRef(new Set<string>());
  const key = storeIds.join(",");

  useEffect(() => {
    for (const id of key ? key.split(",") : []) {
      if (asked.current.has(id)) continue;
      asked.current.add(id);
      pageOf(id, 1).then((r) =>
        setByStore((prev) => ({
          ...prev,
          [id]: r.view
            ? { items: r.view.items, total: r.view.pagination.total, page: 1 }
            : { total: 0, page: 0, error: r.message ?? "Couldn't load the nearby organizations, please try again." },
        }))
      );
    }
  }, [key, retries]);

  // The first page failed: ask again.
  const retry = useCallback((storeId: string) => {
    asked.current.delete(storeId);
    setByStore((prev) => {
      const next = { ...prev };
      delete next[storeId];
      return next;
    });
    setRetries((n) => n + 1);
  }, []);

  // Show more: the store's next 10, added after the ones on screen.
  const loadMore = useCallback(
    (storeId: string) => {
      const current = byStore[storeId];
      if (!current?.items || current.loadingMore) return;
      const page = current.page + 1;
      setByStore((prev) => ({ ...prev, [storeId]: { ...current, loadingMore: true, moreError: undefined } }));
      pageOf(storeId, page).then((r) =>
        setByStore((prev) => {
          const entry = prev[storeId];
          if (!entry?.items) return prev;
          if (!r.view)
            return {
              ...prev,
              [storeId]: { ...entry, loadingMore: false, moreError: r.message ?? "Couldn't load more, please try again." },
            };
          const known = new Set(entry.items.map((org) => org.schoolId));
          const items = [...entry.items, ...r.view.items.filter((org) => !known.has(org.schoolId))];
          // An empty page (the list shrank meanwhile) ends it, so Show more doesn't stay for nothing.
          const total = r.view.items.length === 0 ? items.length : r.view.pagination.total;
          return { ...prev, [storeId]: { items, total, page, loadingMore: false } };
        })
      );
    },
    [byStore]
  );

  return { byStore, retry, loadMore };
}
