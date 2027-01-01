import { cn } from "@/utils/cn";
import { CARD } from "@/components/sponsor/styles";
import type { MerchantSplit } from "@/utils/types/affiliate-program";

interface SplitCardProps {
  split: MerchantSplit;
  className?: string;
}

// The organization's share of net commission and Dime's (the platform split). Never written as a share of a
// sale (SDS §6.1).
export default function SplitCard({ split, className }: SplitCardProps) {
  return (
    <div className={cn(CARD, "rounded-[14px] p-5 max-sm:p-4 flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <p className="text-xs font-semibold tracking-[1px] text-[#a8a8a8]">YOUR SHARE OF NET COMMISSION</p>
          <p className="font-display font-extrabold text-[40px] max-sm:text-[28px] leading-none text-[#a3e3a5]">{split.orgSharePercent}%</p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[1px] text-[#a8a8a8]">DIME</p>
          <p className="font-display font-extrabold text-[40px] max-sm:text-[28px] leading-none">{split.dimeSharePercent}%</p>
        </div>
      </div>
      <p className="text-sm text-[#bdbdbd]">
        The share applies to the commission merchants pay on purchases fans make with a linked card. Split rule{" "}
        {split.ruleVersion}.
      </p>
    </div>
  );
}
