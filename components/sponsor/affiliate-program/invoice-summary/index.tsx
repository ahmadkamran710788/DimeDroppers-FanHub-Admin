import { ExternalLink } from "lucide-react";
import { cn } from "@/utils/cn";
import { formatInstantDate } from "@/utils/helper";
import { utcMonthLabel } from "@/utils/time-zone";
import { formatCents } from "@/components/sponsor/sponsor-api";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { INVOICE_TONE } from "@/components/sponsor/affiliate-program/data";
import { HINT_LINK } from "@/components/sponsor/styles";
import type { MerchantInvoice } from "@/utils/types/affiliate-program";

interface InvoiceSummaryProps {
  invoice: MerchantInvoice;
  // On the statement page the month is already in the title.
  showPeriod?: boolean;
  className?: string;
}

// Statuses that can still be paid from Stripe's invoice page.
const PAYABLE = new Set(["OPEN", "PAYMENT_FAILED", "UNCOLLECTIBLE"]);

// A commission invoice: what's left to pay, how it's collected, the processing fee and credit, Pay now (Stripe's
// page, in a new tab) and the PDF (FANHUB_MERCHANT_BILLING_FRONTEND.md §3).
export default function InvoiceSummary({ invoice, showPeriod = true, className }: InvoiceSummaryProps) {
  const left = invoice.amountDueCents - invoice.amountPaidCents;
  const payable = PAYABLE.has(invoice.status) && invoice.hostedInvoiceUrl;
  const currency = invoice.currency.toUpperCase();
  const details = [
    invoice.collectionLabel,
    invoice.creditAppliedCents ? `${formatCents(invoice.creditAppliedCents, currency)} credit used` : null,
    invoice.processingFeeCents
      ? `includes ${formatCents(invoice.processingFeeCents, currency)} payment processing fee`
      : null,
    invoice.status === "PAID" && invoice.paidAt
      ? `paid ${formatInstantDate(invoice.paidAt)}`
      : invoice.status !== "VOID" && invoice.status !== "SETTLED_BY_CREDIT"
        ? `due ${formatInstantDate(invoice.dueAt)}`
        : null,
  ].filter(Boolean);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-4 px-4 py-3 rounded-[12px] border bg-[#0b0b0b]",
        invoice.isOverdue ? "border-[#5a2a2a]" : "border-[#262626]",
        invoice.status === "VOID" && "opacity-60",
        className
      )}
    >
      <div className="flex-[1_1_260px] min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[16px] font-semibold">
            {showPeriod ? utcMonthLabel(invoice.period.start) : "Invoice"}
            {invoice.number ? ` · ${invoice.number}` : ""}
          </span>
          <StatusBadge label={invoice.statusLabel} tone={INVOICE_TONE[invoice.status]} />
          {invoice.isOverdue && invoice.status !== "PAID" && <StatusBadge label="Overdue" tone="red" />}
        </div>
        <p className="text-sm text-[#a8a8a8]">{details.join(" · ")}</p>
        {invoice.status === "VOID" && <p className="text-sm text-[#a8a8a8]">Cancelled: replaced by a new invoice.</p>}
        {invoice.lastPaymentError && invoice.status !== "PAID" && (
          <p className="text-sm text-[#ff9a9a]">{invoice.lastPaymentError}</p>
        )}
      </div>
      <div className="text-right">
        <div className="font-display font-extrabold text-[24px] leading-none">
          {formatCents(invoice.status === "PAID" ? invoice.amountPaidCents : left, currency)}
        </div>
        <div className="text-xs text-[#a8a8a8]">{invoice.status === "PAID" ? "paid" : "to pay"}</div>
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        {payable && (
          <a
            href={invoice.hostedInvoiceUrl ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] bg-[#6a4be6] text-white font-bold"
          >
            Pay now <ExternalLink className="size-3.5" />
          </a>
        )}
        {invoice.invoicePdfUrl && (
          <a href={invoice.invoicePdfUrl} target="_blank" rel="noopener noreferrer" className={HINT_LINK}>
            PDF
          </a>
        )}
      </div>
    </div>
  );
}
