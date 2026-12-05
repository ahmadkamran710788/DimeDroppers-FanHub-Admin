"use client";

import { useCallback, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { routes } from "@/utils/routes";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import type { MerchantInvoice } from "@/utils/types/affiliate-program";

export interface InvoiceRetryResult {
  // The invoice after the charge (PAID, or PAYMENT_FAILED with its lastPaymentError).
  invoice?: MerchantInvoice;
  // 409 "Choose a card or US bank account for automatic payment first": open the autopay setup.
  needsMethod: boolean;
  // 409 "This invoice has no failed payment to try again": load the invoice again.
  stale: boolean;
}

// The hold lifts through Stripe's webhook "within seconds" of a paid retry, so billing loads once more after this.
const HOLD_RECHECK_MS = 4000;

// Try again on a commission invoice: POST /invoices/:id/retry charges it now with the current autopay method
// (FANHUB_MERCHANT_BILLING_FRONTEND.md §3.2a). Shows the outcome and loads billing again (the hold banner).
export function useInvoiceRetry() {
  const { reloadBilling } = useAffiliateProgram();
  const recheck = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(recheck.current), []);

  return useCallback(
    async (invoiceId: string): Promise<InvoiceRetryResult> => {
      const r = await sponsorRequest<MerchantInvoice>("POST", routes.api.merchantInvoiceRetry(invoiceId));
      if (r.view) {
        const invoice = r.view;
        if (invoice.status === "PAID") toast.success("Payment received");
        else if (invoice.status === "PAYMENT_FAILED")
          toast.error(invoice.lastPaymentError ?? "The payment did not go through.");
        else toast.success("Payment tried again");
        reloadBilling();
        window.clearTimeout(recheck.current);
        if (invoice.status === "PAID") recheck.current = window.setTimeout(reloadBilling, HOLD_RECHECK_MS);
        return { invoice, needsMethod: false, stale: false };
      }
      toast.error(r.message ?? "Couldn't try the payment again, please try again.");
      const needsMethod = r.status === 409 && /automatic payment/i.test(r.message ?? "");
      return { needsMethod, stale: r.status === 409 && !needsMethod };
    },
    [reloadBilling]
  );
}
