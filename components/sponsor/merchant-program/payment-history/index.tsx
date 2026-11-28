import { cn } from "@/utils/cn";
import { plural } from "@/utils/helper";
import Button from "@/components/common/button";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { CARD, SECTION_TITLE } from "@/components/sponsor/styles";
import { dayLabel, monthLabel } from "@/components/sponsor/merchant-program/data";
import type { MerchantPayment } from "@/utils/types/merchant-program";

interface PaymentHistoryProps {
  payments: MerchantPayment[];
}

// Earlier months' givebacks paid to Dime. Invoices come with the merchant program API.
export default function PaymentHistory({ payments }: PaymentHistoryProps) {
  return (
    <section
      aria-label="Payment history"
      className={cn(CARD, "flex-[1_1_320px] min-w-0 rounded-[14px] p-6 flex flex-col gap-1.5")}
    >
      <h2 className={cn(SECTION_TITLE, "mb-2")}>Payments to Dime</h2>
      {payments.map((payment) => (
        <div key={payment.id} className="flex items-center justify-between gap-3 py-3 border-t border-[#222]">
          <div>
            <div className="text-[15px] font-semibold">{monthLabel(payment.period)}</div>
            <div className="text-[13px] text-[#a8a8a8]">
              Paid {dayLabel(payment.paidOn)} · {plural(payment.receiptCount, "receipt")}
            </div>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="text-[15px] font-bold">{formatCents(payment.amountCents)}</div>
            <Button
              variant="text"
              size="sm"
              label="Invoice"
              disabled
              title="Coming soon"
              className="h-auto px-0 text-[13px] text-[#c9b8ff]"
            />
          </div>
        </div>
      ))}
      {payments.length === 0 && <p className="py-3 text-sm text-[#bdbdbd]">No payments yet.</p>}
    </section>
  );
}
