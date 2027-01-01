"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Checkbox from "@/components/common/checkbox";
import { cn } from "@/utils/cn";

export interface GameOption {
  value: string;
  // "Twin Lakes vs Sparks, Jan 8, 6:00 PM" in the list.
  label: string;
  // The same with the year, for the closed field when it's the only pick.
  fullLabel: string;
}

// "No specific game": picking it clears the games, picking a game clears it.
export const GENERAL = "general";

interface GamesPickerProps {
  name: string;
  label: string;
  options: GameOption[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  // While the games load, or when the team has none.
  placeholder?: string;
}

// Figma 1728:16809 "Games (optional)": Select's white 48px field, opening a list in the page flow 8px under it (it
// pushes the footer down, unlike the overlay dropdowns): #1c1c22 with a 12% white border, 8px corners and padding,
// 40px rows 4px apart, a ticked row on 8% white. Not common MultiSelect, which opens an overlay on a grey field.
export default function GamesPicker({ name, label, options, value, onChange, disabled, placeholder = "Select games" }: GamesPickerProps) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = (key: string) => {
    if (key === GENERAL) return onChange(value.includes(GENERAL) ? [] : [GENERAL]);
    const games = value.filter((v) => v !== GENERAL);
    onChange(games.includes(key) ? games.filter((v) => v !== key) : [...games, key]);
  };

  const games = value.filter((v) => v !== GENERAL);
  const shown = value.includes(GENERAL)
    ? "General announcement"
    : games.length === 1
      ? (options.find((o) => o.value === games[0])?.fullLabel ?? "")
      : games.length > 1
        ? `${games.length} games selected`
        : "";
  const rows = [{ value: GENERAL, label: "General announcement" }, ...options];

  return (
    <div ref={boxRef} className="flex flex-col gap-2">
      <label htmlFor={name} className="text-base font-medium leading-6 text-white">
        {label}
      </label>
      <div className="relative flex items-center">
        {/* The field's trigger, drawn like Select's light field (it opens the list below, it isn't an action). */}
        <button
          id={name}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${name}-list` : undefined}
          disabled={disabled}
          onClick={() => setOpen((o) => !o)}
          className="w-full h-12 rounded-[8px] border-2 bg-white pl-[14px] pr-[38px] flex items-center text-left text-base font-medium leading-6 text-midnight-navy border-[#0b1c2d1c] shadow-[inset_0px_1px_0px_0px_#ffffff29] outline-none focus:border-steel-blue transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className={cn("min-w-0 truncate", !shown && "text-midnight-navy/50")}>{shown || placeholder}</span>
        </button>
        <Image src="/icons/icon-chevron-down.svg" alt="" width={24} height={24} className={cn("absolute right-4 size-6 pointer-events-none transition-transform", open && "rotate-180")} />
      </div>
      {open && (
        <div
          id={`${name}-list`}
          role="listbox"
          aria-multiselectable
          aria-label={label}
          className="w-full max-h-[320px] overflow-y-auto panel-scroll flex flex-col gap-1 p-2 bg-[#1c1c22] border border-[#ffffff1f] rounded-[8px]"
        >
          {rows.map((row) => {
            const checked = value.includes(row.value);
            return (
              // A whole clickable row (checkbox and name), not an action button.
              <button
                key={row.value}
                type="button"
                role="option"
                aria-selected={checked}
                onClick={() => toggle(row.value)}
                className={cn(
                  "shrink-0 w-full flex items-center gap-3 px-4 py-2 rounded-[8px] text-left text-base leading-6 text-white cursor-pointer transition-colors",
                  checked ? "bg-[#ffffff14]" : "hover:bg-[#ffffff0a]"
                )}
              >
                <Checkbox variant="gradient-sm" checked={checked} className="border-[#ffffff66]" />
                <span className="min-w-0 truncate">{row.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
