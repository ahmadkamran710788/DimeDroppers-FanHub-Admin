import { X } from "lucide-react";
import { cn } from "@/utils/cn";
import Button from "@/components/common/button";

const CHIP = "inline-flex items-center gap-1 max-w-full min-h-8 rounded-full border text-sm";

export interface RemovableChip {
  value: string;
  label: string;
  // Amber, for a pick that needs a look (e.g. an organization removed since).
  warn?: boolean;
}

interface RemovableChipsProps {
  // The chips, in the order picked.
  items: RemovableChip[];
  // Set: each chip gets an × that removes it. Unset: the chips only show the picks.
  onRemove?: (value: string) => void;
  // Names the list for screen readers.
  ariaLabel: string;
  className?: string;
}

// Picks shown as rounded chips on dark cards, e.g. under a MultiSelect (removable) or on a review (read-only).
export default function RemovableChips({ items, onRemove, ariaLabel, className }: RemovableChipsProps) {
  if (items.length === 0) return null;

  return (
    <ul aria-label={ariaLabel} className={cn("flex flex-wrap gap-2", className)}>
      {items.map((c) => (
        <li
          key={c.value}
          className={cn(
            CHIP,
            c.warn ? "border-[#5a4020] bg-[#2a1f12] text-[#ffc999]" : "border-[#3a3a3a] bg-[#1a1a1a] text-white",
            onRemove ? "pl-3 pr-1" : "px-3 py-1"
          )}
        >
          <span className="min-w-0 break-words">{c.label}</span>
          {onRemove && (
            <Button
              size="icon"
              icon={<X className="size-3.5" strokeWidth={2.2} />}
              aria-label={`Remove ${c.label}`}
              onClick={() => onRemove(c.value)}
              className="size-7 bg-transparent text-[#bdbdbd] hover:bg-white/10 hover:text-white"
            />
          )}
        </li>
      ))}
    </ul>
  );
}
