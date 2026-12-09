"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { splitLabel } from "@/components/organization/fanhub-ai/item-summary";
import type { AgentOption } from "@/utils/types/organiser-agent";
import { cn } from "@/utils/cn";

interface OptionsBlockProps {
  options: AgentOption[];
  // Only the newest reply's options can be picked, and not while a reply is due.
  active: boolean;
  // The organiser's reply to this message: an option with that label shows as picked.
  answer?: string | null;
  onPick: (option: AgentOption) => void;
}

// A label that ends in a day and time ("Tue, Dec 8, 4:30 PM ET").
const looksLikeWhen = (text: string) => /\b(mon|tue|wed|thu|fri|sat|sun)\b|\d{1,2}:\d{2}\s?(am|pm)/i.test(text);

// Choices the agent offers, each in its own box with a radio ring; picking one sends its label with its id.
// "Title · Day, time" labels show the time on a second line.
export default function OptionsBlock({ options, active, answer, onPick }: OptionsBlockProps) {
  const [clicked, setClicked] = useState<string | null>(null);
  if (!options?.length) return null;
  const answered = answer?.trim() ? options.find((o) => o.label.trim() === answer.trim())?.id : undefined;
  const picked = clicked ?? answered ?? null;

  // Short answers (Home / Away, a sport) sit side by side; longer ones take a row each on phones.
  const short = options.every((o) => o.label.length <= 24);

  return (
    <div
      role="radiogroup"
      aria-label="Choose one"
      className={cn("grid gap-2", short ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2")}
    >
      {options.map((option) => {
        const { title, meta } = splitLabel(option.label);
        const on = picked === option.id;
        return (
          // A whole clickable choice card, not an action button.
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={!active}
            onClick={() => {
              setClicked(option.id);
              onPick(option);
            }}
            className={cn(
              "flex items-start gap-3 rounded-[10px] border p-3 text-left transition-colors",
              on ? "border-[#8b6dff] bg-[#2a2148]" : "border-white/15 bg-white/[0.04]",
              active && !on && "hover:border-[#8b6dff]/60 hover:bg-white/[0.07]",
              !active && !on && "opacity-50 cursor-not-allowed"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 size-4 shrink-0 rounded-full",
                on ? "border-[5px] border-[#8b6dff]" : "border-2 border-white/40"
              )}
            />
            <span className="min-w-0 flex flex-col gap-1">
              <span className="text-sm font-semibold leading-snug text-white break-words">{title}</span>
              {meta && (
                <span className="flex items-center gap-1 text-xs text-white/60">
                  {looksLikeWhen(meta) && <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />}
                  <span className="break-words">{meta}</span>
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
