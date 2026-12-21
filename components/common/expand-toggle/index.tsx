"use client";

import Image from "next/image";
import { cn } from "@/utils/cn";

interface ExpandToggleProps {
  expanded: boolean;
  onToggle: () => void;
  // Read by screen readers, e.g. "game details".
  label: string;
  className?: string;
}

// Figma "Row expand": the 24px chevron box at the start of a table row that opens its details under it.
// Closed: a white 18px down chevron on a 6% fill. Open (Schedule 2.2): a white up chevron on a 16% fill.
export default function ExpandToggle({ expanded, onToggle, label, className }: ExpandToggleProps) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      aria-label={expanded ? `Hide ${label}` : `Show ${label}`}
      onClick={onToggle}
      className={cn(
        "size-6 shrink-0 rounded-[6px] border border-[#ffffff1f] flex items-center justify-center transition-colors",
        expanded ? "bg-[#ffffff29]" : "bg-[#ffffff0f] hover:bg-white/[0.12]",
        className
      )}
    >
      <Image
        src={expanded ? "/icons/icon-row-collapse.svg" : "/icons/icon-row-expand.svg"}
        alt=""
        width={18}
        height={18}
        className="size-[18px]"
      />
    </button>
  );
}
