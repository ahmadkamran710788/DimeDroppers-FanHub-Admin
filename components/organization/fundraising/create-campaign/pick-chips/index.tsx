"use client";

import Button from "@/components/common/button";
import { cn } from "@/utils/cn";

interface PickChipsProps {
  // E.g. "Choose stats for pledging".
  label: string;
  options: readonly string[];
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
}

// Figma 15.4d "Chips": a 16/24 label, then chips 8px apart that wrap. A chip is 14/20 text in 8px-round box, 16px by
// 8px padding; a picked one is 8% white with the 1px CTA gradient ring, the others 4% white with a 12% white border.
// Any number can be picked; they keep the order shown.
export default function PickChips({ label, options, value, onChange, error }: PickChipsProps) {
  const toggle = (option: string) =>
    onChange(value.includes(option) ? value.filter((v) => v !== option) : options.filter((o) => o === option || value.includes(o)));
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span className="text-base leading-6 text-white">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const on = value.includes(option);
          return (
            <Button
              key={option}
              variant="text"
              label={option}
              aria-pressed={on}
              onClick={() => toggle(option)}
              className={cn(
                // min-w-0: as wide as its label, not Button's 120px minimum.
                "h-auto min-w-0 gap-0 rounded-[8px] text-sm leading-5 font-normal text-white hover:text-white",
                // The ring is drawn over the padding box, so 17/9px keeps the label where the 1px border + 16/8 puts it.
                on
                  ? "gradient-ring [--ring-width:1px] px-[17px] py-[9px] bg-[#ffffff14]"
                  : "px-4 py-2 border border-[#ffffff1f] bg-[#ffffff0a] hover:border-[#ffffff33]"
              )}
            />
          );
        })}
      </div>
      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
}
