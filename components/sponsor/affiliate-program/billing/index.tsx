"use client";

import { useCallback, useEffect, useState } from "react";
import { plural } from "@/utils/helper";
import Loader from "@/components/common/loader";
import StatCard from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import LoadProblem from "@/components/sponsor/load-problem";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import AutoCharge from "@/components/sponsor/affiliate-program/billing/auto-charge";
import AutopayCard from "@/components/sponsor/affiliate-program/billing/autopay-card";
import AutopaySetup from "@/components/sponsor/affiliate-program/billing/autopay-setup";
import HoldBanner from "@/components/sponsor/affiliate-program/billing/hold-banner";
import InvoiceList from "@/components/sponsor/affiliate-program/billing/invoice-list";
import { STAT_TINTS } from "@/components/sponsor/affiliate-program/data";

// Billing tab (FANHUB_MERCHANT_BILLING_FRONTEND.md §2): the billing hold, progress towards the next automatic
// charge, the balance, automatic payment (required) and the commission invoices. Billing comes from the program
// context, which the notice above the tabs shares. Paying happens on Stripe's invoice page; back here (the tab
// regains focus) everything loads again.
export default function AffiliateBilling() {
  const { billing, billingLoading, billingError, reloadBilling, setBilling } = useAffiliateProgram();
  const [refreshKey, setRefreshKey] = useState(0);
  // The autopay setup, opened from the autopay card, the hold banner or a Try again with no method.
  const [settingUp, setSettingUp] = useState(false);
  const refreshInvoices = useCallback(() => setRefreshKey((n) => n + 1), []);
  const openSetup = useCallback(() => setSettingUp(true), []);

  useEffect(() => {
    // Opening the tab loads billing afresh (the context's copy is from when the program loaded).
    reloadBilling();
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      reloadBilling();
      refreshInvoices();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [reloadBilling, refreshInvoices]);

  if (billingLoading) return <Loader />;
  if (!billing) return <LoadProblem message={`Couldn't load billing: ${billingError}`} onRetry={reloadBilling} />;

  const { balance } = billing;
  const currency = balance.currency.toUpperCase();
  return (
    <div className="flex flex-col gap-6">
      {billing.hold.active && (
        <HoldBanner
          hold={billing.hold}
          refreshKey={refreshKey}
          onRetried={refreshInvoices}
          onChangeMethod={openSetup}
        />
      )}
      {billing.autoCharge && <AutoCharge autoCharge={billing.autoCharge} currency={currency} />}
      <StatGrid className="gap-5 sm:grid-cols-3">
        <StatCard
          label="Due"
          value={formatCents(balance.openCents, currency)}
          tint={STAT_TINTS[2]}
          caption={plural(balance.openInvoiceCount, "open invoice")}
        />
        <StatCard
          label="Overdue"
          value={formatCents(balance.overdueCents, currency)}
          tint={STAT_TINTS[3]}
          caption={plural(balance.overdueInvoiceCount, "invoice")}
        />
        <StatCard
          label="Credit"
          value={formatCents(balance.creditCents, currency)}
          tint={STAT_TINTS[0]}
          caption="taken off your next invoice"
        />
      </StatGrid>
      <AutopayCard billing={billing} onSetUp={openSetup} />
      <InvoiceList refreshKey={refreshKey} onNeedsMethod={openSetup} />

      {settingUp && (
        <AutopaySetup
          billing={billing}
          onClose={() => setSettingUp(false)}
          onSaved={(next) => {
            setSettingUp(false);
            setBilling(next);
            // Saving charges failed or unpaid invoices again: their statuses changed.
            refreshInvoices();
          }}
          onStale={() => {
            setSettingUp(false);
            reloadBilling();
          }}
        />
      )}
    </div>
  );
}
