"use client";

import { useCallback, useEffect, useState } from "react";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { PAGE_SIZE } from "@/components/organization/billing-info/data";
import type { BillingPage } from "@/utils/types/org-billing";

// One page of a billing list (earnings or withdrawals), newest first. `reload` reads the current page again
// (e.g. when the panel tab is back in focus); `items` is null until the first answer, `error` on a failure.
export function useBillingList<T>(endpoint: string) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<BillingPage<T> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    sponsorRequest<BillingPage<T>>("GET", endpoint, { params: { page, limit: PAGE_SIZE } }).then((res) => {
      if (cancelled) return;
      if (res.view) {
        setData(res.view);
        setError(null);
      } else setError(res.message ?? "Couldn't load this list.");
    });
    return () => {
      cancelled = true;
    };
  }, [endpoint, page, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  return {
    items: data?.items ?? null,
    page,
    pageCount: data?.pagination.totalPages ?? 1,
    setPage,
    error,
    reload,
  };
}
