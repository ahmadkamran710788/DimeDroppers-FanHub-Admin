import { cn } from "@/utils/cn";
import { plural } from "@/utils/helper";
import { formatCents } from "@/components/sponsor/sponsor-api";
import OrgShield from "@/components/sponsor/merchant-program/org-shield";
import type { LinkedOrg } from "@/components/sponsor/merchant-program/use-merchant-program";

interface OrgCardProps {
  org: LinkedOrg;
  // This organization's QR code is the one shown.
  selected: boolean;
  // "November".
  month: string;
  onSelect: () => void;
}

// A linked organization: its rate, this month's receipts and the giveback from its verified ones.
export default function OrgCard({ org, selected, month, onSelect }: OrgCardProps) {
  return (
    // A clickable card (it shows this organization's QR code), not an action button.
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "w-full text-left flex items-center gap-3.5 p-4 rounded-[14px] border text-white transition-colors",
        selected ? "bg-[#17151f] border-[#8b6dff]" : "bg-[#141414] border-[#222] hover:border-[#3a3a3a]"
      )}
    >
      <OrgShield org={org} />
      <span className="flex-1 min-w-0 flex flex-col gap-1">
        <span className="text-[17px] font-bold">{org.name}</span>
        <span className="text-sm text-[#bdbdbd]">
          {org.ratePercent}% giveback · {plural(org.receiptCount, "receipt")} in {month}
        </span>
      </span>
      <span className="flex-none text-right flex flex-col gap-0.5">
        <span className="text-xs text-[#a8a8a8]">Giveback</span>
        <span className="font-display font-extrabold text-[26px] leading-none">{formatCents(org.givebackCents)}</span>
      </span>
    </button>
  );
}
