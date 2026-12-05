"use client";

import { useEffect, useState } from "react";
import { routes } from "@/utils/routes";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import Select from "@/components/common/select";
import LoadProblem from "@/components/sponsor/load-problem";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import InvoiceSummary from "@/components/sponsor/affiliate-program/invoice-summary";
import { EMPTY, PANEL, PANEL_TITLE, SELECT } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantInvoice, Paged } from "@/utils/types/affiliate-program";

const PAGE_SIZE = 12;
const STATUS_OPTIONS = [
  { value: "all", label: "All invoices" },
  { value: "OPEN", label: "Due" },
  { value: "PAYMENT_FAILED", label: "Payment failed" },
  { value: "UNCOLLECTIBLE", label: "Unpaid" },
  { value: "PAID", label: "Paid" },
  { value: "SETTLED_BY_CREDIT", label: "Covered by credit" },
  { value: "VOID", label: "Cancelled" },
  { value: "CREATING", label: "Being prepared" },
];

interface InvoiceListProps {
  // Goes up when the tab regains focus (back from paying on Stripe) or billing changed, so the list loads again.
  refreshKey: number;
  // Try again needs an automatic payment method first: open the autopay setup.
  onNeedsMethod: () => void;
}

// The commission invoices, newest first, with Pay now on those still payable and Try again on a failed or unpaid
// one (FANHUB_MERCHANT_BILLING_FRONTEND.md §3.1, §3.2a).
export default function InvoiceList({ refreshKey, onNeedsMethod }: InvoiceListProps) {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const list = useAffiliateGet<Paged<MerchantInvoice>>(routes.api.merchantInvoices, { status, page, limit: PAGE_SIZE });
  const { reload, setView } = list;
  const view = list.view;

  // The retried invoice replaces its row; nothing left to retry loads the list again.
  const retried = (invoice?: MerchantInvoice) => {
    if (!invoice) return reload();
    setView((page) => ({ ...page, items: page.items.map((item) => (item.id === invoice.id ? invoice : item)) }));
  };

  useEffect(() => {
    if (refreshKey > 0) reload();
  }, [refreshKey, reload]);

  return (
    <section aria-label="Invoices" className={PANEL}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className={PANEL_TITLE}>Invoices</h3>
          <p className="mt-1 text-[15px] text-[#bdbdbd]">
            One invoice per final statement, charged to your automatic payment a few minutes after it&apos;s final.
            Unpaid after 14 days, it&apos;s overdue.
          </p>
        </div>
        <Select
          label="Status"
          name="invoices-status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={STATUS_OPTIONS}
          variant="dark"
          className="w-[220px]"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
      </div>

      {list.loading ? (
        <Loader />
      ) : !view ? (
        <LoadProblem message={`Couldn't load the invoices: ${list.error}`} onRetry={reload} />
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>{status === "all" ? "No invoices yet." : "No invoices in this view."}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((invoice) => (
            <InvoiceSummary key={invoice.id} invoice={invoice} onRetried={retried} onNeedsMethod={onNeedsMethod} />
          ))}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={setPage} />
      )}
    </section>
  );
}
