"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { routes } from "@/utils/routes";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import type {
  CountedPage,
  MerchantBilling,
  MerchantOverview,
  MerchantReceiptRow,
  ReceiptTab,
} from "@/utils/types/affiliate-program";

const NO_HOLD: MerchantBilling["hold"] = { active: false, since: null, invoiceId: null, reason: null, message: null };

// A billing answer as the screens read it. A backend without the billing hold and the $100 automatic charge
// (before the 4 Dec billing docs went live) leaves out `hold` and `autoCharge`: read that as no hold and no
// auto-charge progress, so the notice above the tabs and the Billing tab don't break on it.
export function normalizeBilling(billing: MerchantBilling): MerchantBilling {
  return { ...billing, hold: billing.hold ?? NO_HOLD, autoCharge: billing.autoCharge ?? null };
}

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
  // GET /billing (hold, auto-charge progress, autopay, balance), for the notice above the tabs, the Overview and
  // the Billing tab; null until loaded or when it failed. A reload keeps the last answer on screen.
  billing: MerchantBilling | null;
  billingLoading: boolean;
  billingError?: string;
  reloadBilling: () => void;
  // A billing write (PUT /billing/autopay) answers the whole billing object; it replaces this one.
  setBilling: (billing: MerchantBilling) => void;
}

const AffiliateProgramContext = createContext<AffiliateProgramValue | null>(null);

// The sponsor's Affiliate Program overview, shared by the tab bar (join gate, status banner, agreement dialog,
// the Receipts count) and every tab under it.
export function AffiliateProgramProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState<{ overview?: MerchantOverview; error?: string } | null>(null);
  const [reloads, setReloads] = useState(0);
  const [toReview, setToReview] = useState<number | null>(null);
  const [countReloads, setCountReloads] = useState(0);
  const [billing, setBillingState] = useState<{ billing?: MerchantBilling; error?: string } | null>(null);
  const [billingReloads, setBillingReloads] = useState(0);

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

  useEffect(() => {
    if (!joined) return;
    let cancelled = false;
    sponsorRequest<MerchantBilling>("GET", routes.api.merchantBilling).then((r) => {
      if (cancelled) return;
      // A failed reload keeps the billing already on screen.
      setBillingState((prev) =>
        r.view ? { billing: normalizeBilling(r.view) } : { billing: prev?.billing, error: r.message ?? "Something went wrong" }
      );
    });
    return () => {
      cancelled = true;
    };
  }, [joined, billingReloads]);

  const reload = useCallback(() => {
    setLoaded(null);
    setReloads((n) => n + 1);
  }, []);
  const setOverview = useCallback((overview: MerchantOverview) => setLoaded({ overview }), []);
  const refreshToReview = useCallback(() => setCountReloads((n) => n + 1), []);
  const reloadBilling = useCallback(() => {
    // With nothing on screen yet (it failed), show the loader again while it retries.
    setBillingState((prev) => (prev?.billing ? prev : null));
    setBillingReloads((n) => n + 1);
  }, []);
  const setBilling = useCallback((next: MerchantBilling) => setBillingState({ billing: normalizeBilling(next) }), []);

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
      billing: billing?.billing ?? null,
      billingLoading: !billing,
      billingError: billing?.error,
      reloadBilling,
      setBilling,
    }),
    [loaded, reload, setOverview, toReview, refreshToReview, billing, reloadBilling, setBilling]
  );

  return <AffiliateProgramContext.Provider value={value}>{children}</AffiliateProgramContext.Provider>;
}

export function useAffiliateProgram(): AffiliateProgramValue {
  const value = useContext(AffiliateProgramContext);
  if (!value) throw new Error("useAffiliateProgram must be used inside AffiliateProgramProvider");
  return value;
}
