import { Eye, ExternalLink, List, Tag, type LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import { CARD } from "@/components/sponsor/styles";
import { TEMPLATE_CHIP } from "@/components/sponsor/brand-placements/data";
import StatGrid, { PHONE_CARD_PADDING, phoneValueStyle } from "@/components/common/stat-grid";

type KpiId = "fans" | "VISIT_WEBSITE" | "SURVEY" | "OFFER_PROMO_CODE";

// Each number's icon and its tile colors (the action ones match their setup's chip).
const ICONS: Record<KpiId, { icon: LucideIcon; tile: string }> = {
  fans: { icon: Eye, tile: "bg-[#17153a] text-[#c7d2fe]" },
  VISIT_WEBSITE: { icon: ExternalLink, tile: TEMPLATE_CHIP.VISIT_WEBSITE },
  SURVEY: { icon: List, tile: TEMPLATE_CHIP.SURVEY },
  OFFER_PROMO_CODE: { icon: Tag, tile: TEMPLATE_CHIP.OFFER_PROMO_CODE },
};

interface KpiCardsProps {
  kpis: readonly { id: KpiId; label: string; value: string; plain: string }[];
}

// The period's headline numbers: fans reached and the fans who acted, by kind of action.
export default function KpiCards({ kpis }: KpiCardsProps) {
  return (
    <StatGrid className="sm:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-[14px]">
      {kpis.map((k) => {
        const { icon: Icon, tile } = ICONS[k.id];
        return (
          <div key={k.id} className={cn(CARD, "min-w-0 rounded-[14px] p-[18px] flex flex-col gap-[10px] max-sm:gap-1.5", PHONE_CARD_PADDING)}>
            <span className={cn("size-10 max-sm:size-8 max-sm:rounded-[8px] rounded-[10px] flex items-center justify-center", tile)}>
              <Icon className="size-5 max-sm:size-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className={cn("font-display font-black text-[38px] leading-none", phoneValueStyle(k.value))}>{k.value}</span>
            <span className="text-[15px] max-sm:text-sm font-semibold">{k.label}</span>
            <span className="text-[13px] max-sm:text-xs leading-[1.45] text-[#a8a8a8]">{k.plain}</span>
          </div>
        );
      })}
    </StatGrid>
  );
}
