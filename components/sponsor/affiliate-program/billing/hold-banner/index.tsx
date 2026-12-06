"use client";

import { useEffect, useState } from "react";
import { CircleAlert, ExternalLink, RotateCcw } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { formatInstantDate } from "@/utils/helper";
import Button from "@/components/common/button";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import { useInvoiceRetry } from "@/components/sponsor/affiliate-program/use-invoice-retry";
import { ACTION_OUTLINE, ACTION_PRIMARY } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantBilling, MerchantInvoice } from "@/utils/types/affiliate-program";

interface HoldBannerProps {
  hold: MerchantBilling["hold"];
  // Goes up when the tab regains focus or billing changed, so the held invoice loads again.
  refreshKey: number;
  // A retry answered (paid, failed again, or nothing left to retry): load the invoices again.
  onRetried: () => void;
  // Change payment method, or Try again with no automatic payment method: open the autopay setup.
  onChangeMethod: () => void;
}

// Billing hold (FANHUB_MERCHANT_BILLING_FRONTEND.md §2.5): a commission payment failed, so every live offer is
// paused. Pay the invoice on Stripe's page, try the charge again, or change the method (which charges it again).
// Once nothing is left unpaid, the offers the hold paused go live again by themselves.
export default function HoldBanner({ hold, refreshKey, onRetried, onChangeMethod }: HoldBannerProps) {
  const held = useAffiliateGet<MerchantInvoice>(hold.invoiceId ? routes.api.merchantInvoice(hold.invoiceId) : null);
  const retry = useInvoiceRetry();
  const [retrying, setRetrying] = useState(false);
  const { reload, setView } = held;

  useEffect(() => {
    if (refreshKey > 0) reload();
  }, [refreshKey, reload]);

  async function tryAgain() {
    if (!hold.invoiceId) return;
    setRetrying(true);
    const result = await retry(hold.invoiceId);
    setRetrying(false);
    if (result.invoice) {
      const next = result.invoice;
      setView(() => next);
      onRetried();
    } else if (result.stale) {
      reload();
      onRetried();
    } else if (result.needsMethod) onChangeMethod();
  }

  const invoice = held.view;
  const currency = invoice?.currency.toUpperCase();
  return (
    <div role="alert" className="rounded-[12px] border border-[#5a2a2a] bg-[#2a1414] px-4 py-4 flex flex-col gap-3">
      <div className="flex items-start gap-2.5">
        <CircleAlert className="size-5 shrink-0 mt-0.5 text-[#ff9a9a]" />
        <div className="flex flex-col gap-1 min-w-0">
          <p className="font-bold text-[#ffb4b4]">
            Your offers are paused{hold.since ? ` since ${formatInstantDate(hold.since)}` : ""}
          </p>
          {hold.message && <p className="text-[15px] text-[#ffd0d0]">{hold.message.replace(/[.!]?$/, ".")}</p>}
          <p className="text-[15px] text-[#d4d4d4]">
            Fans can&apos;t use your live offers and their QR codes don&apos;t work. Once nothing is left unpaid, the
            offers this paused go live again by themselves; offers you paused stay paused.
          </p>
          {invoice && (
            <p className="text-sm text-[#bdbdbd]">
              {invoice.number ? `Invoice ${invoice.number}` : "Invoice"} ·{" "}
              {formatCents(invoice.amountDueCents - invoice.amountPaidCents, currency)} to pay
              {invoice.lastPaymentError ? ` · ${invoice.lastPaymentError}` : ""}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {invoice?.hostedInvoiceUrl && (
          <a
            href={invoice.hostedInvoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(ACTION_PRIMARY, "inline-flex items-center gap-1.5")}
          >
            {hold.reason === "ACTION_REQUIRED" ? "Confirm the payment" : "Pay the invoice"}
            <ExternalLink className="size-4" />
          </a>
        )}
        {invoice?.canRetry && (
          <Button
            label={retrying ? "Trying…" : "Try again"}
            icon={<RotateCcw className="size-4" />}
            onClick={tryAgain}
            disabled={retrying}
            className={ACTION_OUTLINE}
          />
        )}
        <Button label="Change payment method" onClick={onChangeMethod} disabled={retrying} className={ACTION_OUTLINE} />
      </div>
    </div>
  );
}
