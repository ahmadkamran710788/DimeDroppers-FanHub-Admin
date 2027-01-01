"use client";

import Image from "next/image";
import { SEND_TO_OPTIONS, type SendTo } from "@/components/organization/communications/data";
import { cn } from "@/utils/cn";

interface SendToCardsProps {
  value: SendTo;
  onChange: (value: SendTo) => void;
  ariaLabel: string;
}

// Figma 1665:17717 "Send to": two equal radio cards, 16px apart, stacked on phones. The picked one has a 1px CTA
// gradient ring and the gradient radio; the other a 1px 12% white border and an empty ring. Not common RadioCards,
// which is the sponsor sign-up's violet look.
export default function SendToCards({ value, onChange, ariaLabel }: SendToCardsProps) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {SEND_TO_OPTIONS.map((option) => {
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
              "cursor-pointer text-left flex items-start gap-3 rounded-[8px] bg-[#ffffff0a] transition-colors",
              // The ring is drawn over the padding box, so 17px keeps the content where the 1px border + 16 puts it.
              on ? "gradient-ring [--ring-width:1px] p-[17px]" : "border border-[#ffffff1f] p-4 hover:border-[#ffffff33]"
            )}
          >
            {on ? (
              <Image src="/icons/icon-radio-checked-20.svg" alt="" width={20} height={20} className="size-5 shrink-0 mt-0.5" />
            ) : (
              <span aria-hidden className="size-5 shrink-0 mt-0.5 rounded-full border-[1.5px] border-[#ffffff66]" />
            )}
            <span className="flex-1 min-w-0 flex flex-col gap-1">
              <span className="text-base font-semibold leading-6 text-white">{option.label}</span>
              <span className="text-sm leading-5 text-[#ffffff99]">{option.description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
