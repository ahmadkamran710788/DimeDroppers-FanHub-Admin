"use client";

import { cn } from "@/utils/cn";
import CheckField from "@/components/common/check-field";

export interface CheckListItem {
  id: string;
  label: string;
  // A muted second line (a store's city, a warning).
  hint?: string;
  // Shown, but can't be ticked (a store switched off); a ticked one can still be unticked.
  disabled?: boolean;
  warn?: boolean;
}

interface CheckListProps {
  idPrefix: string;
  items: CheckListItem[];
  value: string[];
  onChange: (value: string[]) => void;
  max: number;
  error?: string;
}

// Ticks for an offer's stores or organizations, up to `max`.
export default function CheckList({ idPrefix, items, value, onChange, max, error }: CheckListProps) {
  const full = value.length >= max;
  return (
    <div className="flex flex-col gap-2">
      <div className="max-h-[260px] overflow-y-auto flex flex-col gap-1 rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] px-4 py-3">
        {items.map((item) => {
          const checked = value.includes(item.id);
          return (
            <CheckField
              key={item.id}
              id={`${idPrefix}-${item.id}`}
              checked={checked}
              onChange={(on) => onChange(on ? [...value, item.id] : value.filter((id) => id !== item.id))}
              disabled={!checked && (full || Boolean(item.disabled))}
              label={
                <span className="flex flex-col py-1.5">
                  <span>{item.label}</span>
                  {item.hint && (
                    <span className={cn("text-[13px]", item.warn ? "text-[#ffc999]" : "text-[#a8a8a8]")}>
                      {item.hint}
                    </span>
                  )}
                </span>
              }
              ariaLabel={item.label}
            />
          );
        })}
      </div>
      <p className="text-[13px] text-[#a8a8a8]">
        {value.length} of up to {max} picked
      </p>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
