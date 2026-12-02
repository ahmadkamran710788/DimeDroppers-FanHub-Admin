import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import LogoMark from "@/components/sponsor/affiliate-program/logo-mark";
import type { OrgSearchItem } from "@/utils/types/affiliate-program";

interface OrgResultProps {
  item: OrgSearchItem;
  // The row's action on the right (Add, a tick).
  children?: ReactNode;
  // A smaller row without the stores and fan reach line (the offer form's search).
  compact?: boolean;
  className?: string;
}

// One organization found by GET /fanhub/merchant-program/organizations: its logo, name, type, place and
// distance, the stores it is near and its fan reach (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.3).
export default function OrgResult({ item, children, compact = false, className }: OrgResultProps) {
  const place = [item.city, item.state].filter(Boolean).join(", ");
  const nearest = item.nearStores[0];
  const near = nearest
    ? `Near ${nearest.name || nearest.city || "your store"}${item.nearStoreCount > 1 ? ` +${item.nearStoreCount - 1} more` : ""}`
    : null;
  const removedEarlier = !item.added && item.link?.status === "REMOVED";
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3.5 rounded-[12px] border border-[#262626] bg-[#0b0b0b]",
        compact ? "px-3 py-2.5" : "px-4 py-3",
        className
      )}
    >
      <LogoMark logoUrl={item.logoUrl} name={item.name} size={compact ? 36 : 44} />
      <div className="flex-[1_1_220px] min-w-0">
        <div className={cn("font-semibold", compact ? "text-[15px]" : "text-[16px]")}>{item.name ?? "Organization"}</div>
        <div className="text-sm text-[#a8a8a8]">
          {[item.organizationTypeLabel, place, item.distanceMiles !== null ? `${item.distanceMiles} mi` : null]
            .filter(Boolean)
            .join(" · ")}
        </div>
        {!compact && (
          <div className="text-[13px] text-[#8a8a8a]">
            {[near, `${item.fanReach.toLocaleString("en-US")} ${item.fanReach === 1 ? "fan" : "fans"}`].filter(Boolean).join(" · ")}
          </div>
        )}
        {removedEarlier && <div className="text-[13px] text-[#ffc999]">You removed it earlier; you can add it again.</div>}
      </div>
      {children}
    </div>
  );
}
