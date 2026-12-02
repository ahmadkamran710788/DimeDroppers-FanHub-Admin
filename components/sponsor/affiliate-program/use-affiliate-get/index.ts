"use client";

import { useCallback, useEffect, useState } from "react";
import { sponsorRequest, toQuery, type QueryParams } from "@/components/sponsor/sponsor-api";

interface Loaded<T> {
  // The request (endpoint + query) and the reload it answers.
  query: string;
  version: number;
  view?: T;
  error?: string;
  status: number;
}

// One GET of the Affiliate Program API (sponsor or organisation side), loaded again whenever the endpoint or the
// query changes, and on reload(). While a reload of the same query runs, the last answer stays on screen;
// a new query starts empty. A null endpoint loads nothing.
export function useAffiliateGet<T>(endpoint: string | null, params?: QueryParams) {
  const query = endpoint ? `${endpoint}${toQuery(params)}` : null;
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    sponsorRequest<T>("GET", query).then((r) => {
      if (!cancelled)
        setLoaded({ query, version, view: r.view, error: r.view ? undefined : r.message, status: r.status });
    });
    return () => {
      cancelled = true;
    };
  }, [query, version]);

  const same = loaded !== null && loaded.query === query;
  const reload = useCallback(() => setVersion((n) => n + 1), []);
  // Replaces the answer on screen (e.g. with the row an action returned), without a request.
  const setView = useCallback(
    (update: (view: T) => T) =>
      setLoaded((prev) => (prev?.view === undefined ? prev : { ...prev, view: update(prev.view) })),
    []
  );

  return {
    view: same ? loaded.view : undefined,
    error: same && loaded.version === version ? loaded.error : undefined,
    status: same ? loaded.status : undefined,
    // Nothing to show yet for this query (or a retry after a failure is running).
    loading: query !== null && (!same || (loaded.version !== version && loaded.view === undefined)),
    // A reload of the same query is running.
    refreshing: same && loaded.version !== version,
    reload,
    setView,
  };
}
