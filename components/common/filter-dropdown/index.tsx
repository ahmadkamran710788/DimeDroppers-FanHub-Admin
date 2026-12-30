"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/utils/cn";
import { MENU_ITEM } from "@/components/common/floating-panel";

export interface FilterDropdownOption {
  label: string;
  value: string;
}

interface FilterDropdownProps {
  label: string;
  options: readonly FilterDropdownOption[];
  value: string;
  onChange: (value: string) => void;
  icon?: ReactNode;
  // "pill" is the grey filter chip; "accent" is the teal selector (e.g. Upcoming); "glass" is the 48px light-glass
  // selector beside a search field (Buy Tickets' "All tickets" / "All statuses", Figma 10.1): no stroke, its pick
  // shown as its label. With an `icon` it takes the School Dashboard's look: 16px in, 8px gaps, on 15% white.
  variant?: "pill" | "accent" | "glass";
  // The glass trigger's height: "md" 48px (default), "sm" 40px (Media's games filter).
  size?: "md" | "sm";
  // Picking the active option again clears it (unless the filter always needs a value).
  clearable?: boolean;
  align?: "left" | "right";
  className?: string;
  // Infinite scroll for long, paged option lists: called when the list is scrolled near its end.
  // Set, the list scrolls inside a capped height.
  onLoadMore?: () => void;
  // Shows a loading row under the options while the next page loads.
  loadingMore?: boolean;
  // Figma's Fundraising status menu (1379:10202): the picked option keeps its weight and gets a check at its end,
  // and the trigger's chevron stays put while open. Off by default, so the other menus stay as they are.
  checkSelected?: boolean;
  // On phones the trigger fills its row, the chevron at its end, and long labels wrap (the School Dashboard's games
  // filter, the tournament event and division pickers). On wider screens it never outgrows its row. Without it the
  // trigger keeps its size, and on phones the open menu stays inside the screen.
  fullOnPhone?: boolean;
}

// Single-select dropdown filter (Figma "Filter dropdown"): a 40px trigger with the option list in the
// shared dark menu panel beneath it. A chosen filter gets the pink border of Figma's active filter button.
export default function FilterDropdown({
  label,
  options,
  value,
  onChange,
  icon,
  variant = "pill",
  size = "md",
  clearable = true,
  align = "left",
  className,
  onLoadMore,
  loadingMore = false,
  checkSelected = false,
  fullOnPhone = false,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative", fullOnPhone && "max-w-full max-sm:w-full", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "cursor-pointer flex items-center text-white transition-colors whitespace-nowrap",
          fullOnPhone && "max-w-full max-sm:w-full max-sm:text-left max-sm:whitespace-normal [&>svg]:shrink-0",
          variant === "glass"
            ? cn(
                size === "sm" ? "h-10" : "h-12",
                fullOnPhone && (size === "sm" ? "max-sm:h-auto max-sm:min-h-10" : "max-sm:h-auto max-sm:min-h-12"),
                "rounded-[8px] text-base font-medium leading-6",
                icon ? "px-4 gap-2 bg-[#ffffff26] hover:bg-[#ffffff33]" : "px-3 gap-1 bg-[#ebebeb40] hover:bg-[#ebebeb52]",
                // No browser focus ring on the open trigger; the keyboard still gets the lighter fill.
                checkSelected && cn("outline-none", icon ? "focus-visible:bg-[#ffffff33]" : "focus-visible:bg-[#ebebeb52]")
              )
            : cn(
                "h-10 px-4 rounded-[10px] border gap-2 text-[15px] font-medium leading-[1.21]",
                fullOnPhone && "max-sm:h-auto max-sm:min-h-10 max-sm:py-2",
                variant === "accent"
                  ? "bg-teal border-teal hover:opacity-90"
                  : cn("bg-[#ffffff0f] hover:bg-white/[0.12]", selected ? "border-[#ff34bf]" : "border-[#ffffff1f]")
              )
        )}
      >
        {icon}
        {fullOnPhone ? <span className="min-w-0 sm:truncate">{selected?.label ?? label}</span> : (selected?.label ?? label)}
        {variant === "glass" ? (
          <Image
            src="/icons/icon-chevron-down-24.svg"
            alt=""
            width={24}
            height={24}
            className={cn("size-6 shrink-0 transition-transform", fullOnPhone && "max-sm:ml-auto", open && !checkSelected && "rotate-180")}
          />
        ) : (
          <Image
            src="/icons/icon-chevron-down-sm.svg"
            alt=""
            width={16}
            height={16}
            className={cn("size-4 shrink-0 transition-transform", fullOnPhone && "max-sm:ml-auto", variant === "accent" && "brightness-0 invert", open && "rotate-180")}
          />
        )}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className={cn(
            "absolute top-full mt-2 z-30 min-w-full flex flex-col gap-1 p-2 bg-[#1c1c22] border border-[#ffffff1f] rounded-[12px] shadow-[0px_8px_24px_0px_#00000066] overflow-hidden",
            align === "right" ? "right-0" : "left-0",
            fullOnPhone ? "max-sm:w-full" : "max-sm:max-w-[calc(100vw-2rem)]",
            onLoadMore && "max-h-80 overflow-y-auto"
          )}
          onScroll={
            onLoadMore
              ? (e) => {
                  const el = e.currentTarget;
                  if (!loadingMore && el.scrollHeight - el.scrollTop - el.clientHeight < 48) onLoadMore();
                }
              : undefined
          }
        >
          {options.map((o) => {
            const isActive = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  onChange(isActive && clearable ? "" : o.value);
                  setOpen(false);
                }}
                className={cn(
                  MENU_ITEM,
                  "cursor-pointer",
                  "max-sm:whitespace-normal",
                  checkSelected && "flex items-center justify-between gap-4",
                  isActive ? cn("bg-white/[0.06]", !checkSelected && "font-semibold") : "hover:bg-white/[0.06]"
                )}
              >
                {o.label}
                {checkSelected && isActive && (
                  <Image src="/icons/icon-check-white-16.svg" alt="" width={16} height={16} className="size-4 shrink-0" />
                )}
              </button>
            );
          })}
          {loadingMore && <span className={cn(MENU_ITEM, "text-white/70")}>Loading…</span>}
        </div>
      )}
    </div>
  );
}
