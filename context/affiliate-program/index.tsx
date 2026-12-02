"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { routes } from "@/utils/routes";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import type { CountedPage, MerchantOverview, MerchantReceiptRow, ReceiptTab } from "@/utils/types/affiliate-program";

interface AffiliateProgramValue {
  // GET /fanhub/merchant-program; null while loading or when it failed.
  overview: MerchantOverview | null;
  loading: boolean;
  error?: string;
  reload: () => void;
  // Every program write answers the full overview; it replaces this one.
  setOverview: (overview: MerchantOverview) => void;
  // A cancelled program is read only: every write answers 403.
  readOnly: boolean;
  // Receipts waiting for the store's review (the Receipts tab's count); null until known.
  toReview: number | null;
  refreshToReview: () => void;
}

const AffiliateProgramContext = createContext<AffiliateProgramValue | null>(null);

// The sponsor's Affiliate Program overview, shared by the tab bar (join gate, status banner, agreement dialog,
// the Receipts count) and every tab under it.
export function AffiliateProgramProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState<{ overview?: MerchantOverview; error?: string } | null>(null);
  const [reloads, setReloads] = useState(0);
  const [toReview, setToReview] = useState<number | null>(null);
  const [countReloads, setCountReloads] = useState(0);

  useEffect(() => {
    let cancelled = false;
    sponsorRequest<MerchantOverview>("GET", routes.api.merchantProgram).then((r) => {
      if (!cancelled) setLoaded({ overview: r.view, error: r.view ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [reloads]);

  const joined = loaded?.overview?.joined === true;
  useEffect(() => {
    if (!joined) return;
    let cancelled = false;
    sponsorRequest<CountedPage<MerchantReceiptRow, ReceiptTab>>("GET", routes.api.merchantReceipts, {
      params: { tab: "to_review", page: 1, limit: 1 },
    }).then((r) => {
      if (!cancelled && r.view) setToReview(r.view.counts.TO_REVIEW ?? 0);
    });
    return () => {
      cancelled = true;
    };
  }, [joined, countReloads]);

  const reload = useCallback(() => {
    setLoaded(null);
    setReloads((n) => n + 1);
  }, []);
  const setOverview = useCallback((overview: MerchantOverview) => setLoaded({ overview }), []);
  const refreshToReview = useCallback(() => setCountReloads((n) => n + 1), []);

  const value = useMemo<AffiliateProgramValue>(
    () => ({
      overview: loaded?.overview ?? null,
      loading: !loaded,
      error: loaded?.error,
      reload,
      setOverview,
      readOnly: loaded?.overview?.program?.status === "CANCELLED",
      toReview,
      refreshToReview,
    }),
    [loaded, reload, setOverview, toReview, refreshToReview]
  );

  return <AffiliateProgramContext.Provider value={value}>{children}</AffiliateProgramContext.Provider>;
}

export function useAffiliateProgram(): AffiliateProgramValue {
  const value = useContext(AffiliateProgramContext);
  if (!value) throw new Error("useAffiliateProgram must be used inside AffiliateProgramProvider");
  return value;
}
