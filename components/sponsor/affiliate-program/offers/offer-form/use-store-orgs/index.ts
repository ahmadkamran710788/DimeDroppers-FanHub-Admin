"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { routes } from "@/utils/routes";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import type { OrgSearchItem, OrgSearchPage } from "@/utils/types/affiliate-program";

// The API's most per page: a store's 50 nearest organizations come in one request, and Show more needs no other.
export const STORE_ORGS_LIMIT = 50;

export interface StoreOrgs {
  // The store's nearest organizations, nearest first; left out when the request failed.
  items?: OrgSearchItem[];
  // All the organizations within the radius, beyond the ones loaded too.
  total: number;
  error?: string;
}

// The organizations within 25 miles (the API's default radius) of each ticked store, one search per store
// (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.3): an organization's nearStores only names the stores searched, so a
// search per store is how the form knows which store an organization is near. A store is asked once, so ticking
// it again shows its list at once. `byStore` has no entry for a store whose list is still loading.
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
      sponsorRequest<OrgSearchPage>("GET", routes.api.merchantOrganizations, {
        params: { brandLocationIds: id, sort: "NEAREST", page: 1, limit: STORE_ORGS_LIMIT },
      }).then((r) =>
        setByStore((prev) => ({
          ...prev,
          [id]: r.view
            ? { items: r.view.items, total: r.view.pagination.total }
            : { total: 0, error: r.message ?? "Couldn't load the nearby organizations, please try again." },
        }))
      );
    }
  }, [key, retries]);

  const retry = useCallback((storeId: string) => {
    asked.current.delete(storeId);
    setByStore((prev) => {
      const next = { ...prev };
      delete next[storeId];
      return next;
    });
    setRetries((n) => n + 1);
  }, []);

  return { byStore, retry };
}
