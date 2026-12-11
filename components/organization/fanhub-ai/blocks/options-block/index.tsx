"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import Checkbox from "@/components/common/checkbox";
import { splitLabel } from "@/components/organization/fanhub-ai/item-summary";
import PickBar from "@/components/organization/fanhub-ai/pick-bar";
import { pickMessage, usePicks } from "@/components/organization/fanhub-ai/use-picks";
import type { AgentOption, AgentOptionAction } from "@/utils/types/organiser-agent";
import { cn } from "@/utils/cn";

interface OptionsBlockProps {
  options: AgentOption[];
  // Several can be ticked and sent together with one of `actions` ("Done" when there are none).
  multiple?: boolean;
  actions?: AgentOptionAction[];
  // Only the newest reply's options can be picked, and not while a reply is due.
  active: boolean;
  // The organiser's reply to this message: the options it names show as picked.
  answer?: string | null;
  onPick: (option: AgentOption) => void;
  onPickMany: (optionIds: string[], actionId: string | null, text: string) => void;
}

// A label that ends in a day and time ("Tue, Dec 8, 4:30 PM ET").
const looksLikeWhen = (text: string) => /\b(mon|tue|wed|thu|fri|sat|sun)\b|\d{1,2}:\d{2}\s?(am|pm)/i.test(text);

// Choices the agent offers, each in its own box: a radio ring when one is picked (picking sends its label with
// its id), a checkbox when several can be ticked and sent with a button below. "Title · Day, time" labels show
// the time on a second line.
export default function OptionsBlock({
  options,
  multiple = false,
  actions = [],
  active,
  answer,
  onPick,
  onPickMany,
}: OptionsBlockProps) {
  const [clicked, setClicked] = useState<string | null>(null);
  const picks = usePicks(options?.map((o) => o.id) ?? []);
  if (!options?.length) return null;

  const reply = answer?.trim() ?? "";
  // What the organiser already answered: the option of that label, or (picked together) every one it names.
  const answered = (option: AgentOption) =>
    !!reply && (multiple ? reply.includes(option.label.trim()) : reply === option.label.trim());
  const isOn = (option: AgentOption) =>
    multiple ? picks.isPicked(option.id) || (!active && answered(option)) : (clicked ?? options.find(answered)?.id) === option.id;

  // Short answers (Home / Away, a sport) sit side by side; longer ones take a row each on phones.
  const short = options.every((o) => o.label.length <= 24);

  const send = (actionId: string | null) => {
    const ids = picks.picked;
    const labels = ids.map((id) => options.find((o) => o.id === id)?.label ?? "").filter(Boolean);
    const action = actions.find((a) => a.id === actionId)?.label ?? null;
    onPickMany(ids, actionId, pickMessage(action, labels));
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        role={multiple ? "group" : "radiogroup"}
        aria-label={multiple ? "Choose any" : "Choose one"}
        className={cn("grid gap-2", short ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2")}
      >
        {options.map((option) => {
          const { title, meta } = splitLabel(option.label);
          const on = isOn(option);
          return (
            // A whole clickable choice card, not an action button.
            <button
              key={option.id}
              type="button"
              role={multiple ? "checkbox" : "radio"}
              aria-checked={on}
              disabled={!active}
              onClick={() => {
                if (multiple) {
                  picks.toggle(option.id);
                  return;
                }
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
              {multiple ? (
                <Checkbox variant="violet" checked={on} className="-mt-0.5" />
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 size-4 shrink-0 rounded-full",
                    on ? "border-[5px] border-[#8b6dff]" : "border-2 border-white/40"
                  )}
                />
              )}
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
      {multiple && active && (
        <PickBar
          count={picks.picked.length}
          total={options.length}
          actions={actions}
          onAction={send}
          onToggleAll={picks.toggleAll}
        />
      )}
    </div>
  );
}
