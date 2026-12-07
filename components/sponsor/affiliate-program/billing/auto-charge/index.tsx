import ProgressBar from "@/components/common/progress-bar";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantBilling } from "@/utils/types/affiliate-program";

interface AutoChargeProps {
  autoCharge: NonNullable<MerchantBilling["autoCharge"]>;
  currency: string;
}

// Progress towards the next automatic charge: the running statement is charged as soon as its commission reaches
// the limit ($100.00), smaller amounts at month end (FANHUB_MERCHANT_BILLING_FRONTEND.md §0, §2.1).
export default function AutoCharge({ autoCharge, currency }: AutoChargeProps) {
  const { limitCents, unbilledCents, remainingCents } = autoCharge;
  const limit = formatCents(limitCents, currency);
  return (
    <section aria-label="Next automatic charge" className={PANEL}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className={PANEL_TITLE}>Next automatic charge</h3>
        <span className="text-[15px] text-[#d4d4d4]">at {limit}</span>
      </div>
      <ProgressBar
        percent={limitCents > 0 ? (unbilledCents / limitCents) * 100 : 0}
        ariaLabel={`Commission so far towards the ${limit} automatic charge`}
        className="h-2.5"
        barClassName="bg-[#6a4be6]"
      />
      <p className="text-[15px] text-[#d4d4d4]">
        <span className="font-semibold text-white">{formatCents(unbilledCents, currency)}</span> so far ·{" "}
        <span className="font-semibold text-white">{formatCents(remainingCents, currency)}</span> to go
      </p>
      <p className="text-sm text-[#a8a8a8]">
        Your commission is charged as soon as it reaches {limit}, and a new statement starts. Smaller amounts are
        charged at month end.
      </p>
    </section>
  );
}
