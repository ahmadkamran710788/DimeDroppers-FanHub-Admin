"use client";

import Image from "next/image";
import { cn } from "@/utils/cn";

export interface OptionCard<T extends string> {
  value: T;
  label: string;
  // A muted 14/20 line under the label, e.g. "One team goal and one progress bar.".
  description?: string;
}

interface OptionCardsProps<T extends string> {
  options: readonly OptionCard<T>[];
  // "" for none picked yet.
  value: T | "";
  onChange: (value: T) => void;
  ariaLabel: string;
  // Shows the group with a red note under it, e.g. "Pick what you're raising money for".
  error?: string;
  className?: string;
}

// The redesign's radio cards (Fundraising 15.4a–d "Option", Communications' "Send to"): two equal cards a row, 16px
// apart, stacked on phones. A card is a 4% white box with 16px padding, a 20px radio, then the 16/24 semibold label and
// an optional muted line. The picked one has a 1px CTA gradient ring and the gradient radio; the others a 1px 12% white
// border and an empty ring. Cards in a row share the taller one's height.
export default function OptionCards<T extends string>({ options, value, onChange, ariaLabel, error, className }: OptionCardsProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-label={ariaLabel} className={cn("grid grid-cols-1 sm:grid-cols-2 gap-4", className)}>
        {options.map((option) => {
          const on = option.value === value;
          return (
            // A whole clickable card, not an action button.
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => !on && onChange(option.value)}
              className={cn(
                "min-w-0 cursor-pointer text-left flex gap-3 rounded-[8px] bg-[#ffffff0a] transition-colors",
                // Without a muted line the radio is centred on the label; with one it sits at the top.
                option.description ? "items-start" : "items-center",
                // The ring is drawn over the padding box, so 17px keeps the content where the 1px border + 16 puts it.
                on ? "gradient-ring [--ring-width:1px] p-[17px]" : "border border-[#ffffff1f] p-4 hover:border-[#ffffff33]",
                error && !on && "border-error"
              )}
            >
              {on ? (
                <Image src="/icons/icon-radio-checked-20.svg" alt="" width={20} height={20} className="size-5 shrink-0" />
              ) : (
                <span aria-hidden className="size-5 shrink-0 rounded-full border-[1.5px] border-[#ffffff66]" />
              )}
              <span className="flex-1 min-w-0 flex flex-col gap-1">
                <span className="text-base font-semibold leading-6 text-white">{option.label}</span>
                {option.description && <span className="text-sm leading-5 text-[#ffffff99]">{option.description}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
}
