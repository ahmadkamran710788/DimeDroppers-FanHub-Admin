"use client";

import { useState } from "react";
import { cn } from "@/utils/cn";
import FilterChips from "@/components/common/filter-chips";
import { CARD, SECTION_TITLE } from "@/components/sponsor/styles";
import { RECEIPT_FILTERS, RECEIPT_GRID, type ReceiptFilter } from "@/components/sponsor/merchant-program/data";
import ReceiptRow from "@/components/sponsor/merchant-program/receipts/receipt-row";
import ReceiptModal from "@/components/sponsor/merchant-program/receipts/receipt-modal";
import type { PricedReceipt } from "@/components/sponsor/merchant-program/use-merchant-program";
import type { ReceiptStatus } from "@/utils/types/merchant-program";

interface ReceiptsProps {
  receipts: PricedReceipt[];
  onSetStatus: (receiptId: string, status: ReceiptStatus) => void;
}

const COLUMNS = ["RECEIPT", "MEMBER", "ORGANIZATION", "STORE · DATE", "TOTAL", "GIVEBACK", "STATUS"];
// Right-aligned, like their amounts.
const RIGHT = new Set(["TOTAL", "GIVEBACK"]);

// Every receipt members uploaded this month, filtered by status. The table scrolls sideways on a narrow screen.
export default function Receipts({ receipts, onSetStatus }: ReceiptsProps) {
  const [filter, setFilter] = useState<ReceiptFilter>("ALL");
  const [viewingId, setViewingId] = useState<string | null>(null);

  const matches = (f: ReceiptFilter) => (f === "ALL" ? receipts : receipts.filter((r) => r.status === f));
  const options = RECEIPT_FILTERS.map((f) => ({ value: f.value, label: `${f.label} · ${matches(f.value).length}` }));
  const shown = matches(filter);
  const viewing = receipts.find((r) => r.id === viewingId) ?? null;

  return (
    <section aria-label="Receipts" className={cn(CARD, "rounded-[14px] p-6 flex flex-col gap-4")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className={SECTION_TITLE}>Receipts</h2>
          <p className="mt-0.5 text-sm text-[#bdbdbd]">
            Every scan and upload creates a record. Only verified receipts count toward your giveback.
          </p>
        </div>
        <FilterChips variant="pill" ariaLabel="Filter receipts" options={options} value={filter} onChange={setFilter} />
      </div>

      {shown.length > 0 ? (
        <div className="overflow-x-auto">
          <div className="min-w-[940px] flex flex-col gap-2">
            <div className={cn(RECEIPT_GRID, "px-3.5 text-xs font-bold tracking-[1px] text-[#a8a8a8]")}>
              {COLUMNS.map((column) => (
                <span key={column} className={cn(RIGHT.has(column) && "text-right")}>
                  {column}
                </span>
              ))}
            </div>
            {shown.map((receipt) => (
              <ReceiptRow
                key={receipt.id}
                receipt={receipt}
                onView={() => setViewingId(receipt.id)}
                onSetStatus={(status) => onSetStatus(receipt.id, status)}
              />
            ))}
          </div>
        </div>
      ) : (
        <p className="p-5 text-center text-[15px] text-[#bdbdbd]">No receipts in this view.</p>
      )}

      <ReceiptModal
        receipt={viewing}
        onClose={() => setViewingId(null)}
        onSetStatus={(status) => viewing && onSetStatus(viewing.id, status)}
      />
    </section>
  );
}
