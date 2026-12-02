"use client";

import { useEffect, useState } from "react";
import { routes } from "@/utils/routes";
import { plural } from "@/utils/helper";
import Loader from "@/components/common/loader";
import StatCard from "@/components/common/stat-card";
import LoadProblem from "@/components/sponsor/load-problem";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import AutopayCard from "@/components/sponsor/affiliate-program/billing/autopay-card";
import InvoiceList from "@/components/sponsor/affiliate-program/billing/invoice-list";
import { STAT_TINTS } from "@/components/sponsor/affiliate-program/data";
import type { MerchantBilling } from "@/utils/types/affiliate-program";

// Billing tab: the balance, automatic payment and the commission invoices (FANHUB_MERCHANT_BILLING_FRONTEND.md).
// Paying happens on Stripe's invoice page; back here (the tab regains focus) everything loads again.
export default function AffiliateBilling() {
  const billing = useAffiliateGet<MerchantBilling>(routes.api.merchantBilling);
  const [focusKey, setFocusKey] = useState(0);
  const { reload } = billing;

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      reload();
      setFocusKey((n) => n + 1);
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [reload]);

  const view = billing.view;
  if (billing.loading) return <Loader />;
  if (!view) return <LoadProblem message={`Couldn't load billing: ${billing.error}`} onRetry={reload} />;

  const { balance } = view;
  const currency = balance.currency.toUpperCase();
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-5 sm:grid-cols-3">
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
      </div>
      <AutopayCard billing={view} onChanged={(next) => billing.setView(() => next)} onStale={reload} />
      <InvoiceList refreshKey={focusKey} />
    </div>
  );
}
