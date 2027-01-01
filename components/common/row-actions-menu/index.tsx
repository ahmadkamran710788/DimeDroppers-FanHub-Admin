"use client";

import Image from "next/image";
import { Fragment, useCallback, useRef, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import FloatingPanel, { MENU_ITEM } from "@/components/common/floating-panel";

export interface RowAction {
  label: string;
  onSelect: () => void;
  variant?: "default" | "destructive";
  // 18px icon before the label (Figma's menu uses /icons/menu/edit.svg, copy.svg, trash.svg).
  icon?: ReactNode;
  // Shown faded and can't be picked, e.g. an action the backend can't do yet.
  disabled?: boolean;
  // The current choice in a single-pick menu (Add-ons' status, Figma 16.6c): highlighted, with a check at the end.
  selected?: boolean;
}

interface RowActionsMenuProps {
  items: readonly RowAction[];
  ariaLabel: string;
  className?: string;
  // Replaces the default kebab icon, e.g. a labelled "3 Campaigns" trigger.
  trigger?: ReactNode;
  // Extra classes for the open menu, e.g. a wider minimum where Figma draws it wider than 200px.
  menuClassName?: string;
  // "end" (default): right edges line up. "start": left edges line up (a dropdown such as Add-ons' status pill).
  align?: "start" | "end";
  // Gap under the trigger in px (8 by default).
  offset?: number;
}

export default function RowActionsMenu({
  items,
  ariaLabel,
  className,
  trigger,
  menuClassName,
  align = "end",
  offset = 8,
}: RowActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  // Figma draws a divider above the destructive group (e.g. "Delete game") when other actions come before it.
  const firstDestructive = items.findIndex((item) => item.variant === "destructive");

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => (open ? close() : setOpen(true))}
        className={cn(
          // Figma "Row actions": 40px, 1px border inside, 10px corners, a 1px bottom rule and an 18px kebab. While its
          // menu is open: a white border on a 12% fill.
          "size-10 shrink-0 px-2 bg-[#ffffff0f] border border-[#ffffff1f] rounded-[10px] shadow-[inset_0px_-1px_0px_0px_#ffffff33] isolate flex items-center justify-center hover:bg-white/[0.12] transition-colors aria-expanded:border-white aria-expanded:bg-[#ffffff1f]",
          className
        )}
      >
        {trigger ?? <Image src="/icons/icon-kebab.svg" alt="" width={18} height={18} className="size-[18px]" />}
      </button>
      {open && (
        // A long menu (e.g. a sponsor's many store locations) scrolls inside the panel instead of running off
        // the screen, and a long label is cut with "…" (full text on hover), as in the Select and MultiSelect.
        // Figma "Actions menu": 200px wide, 8px under the trigger, right edges lined up.
        <FloatingPanel
          anchorRef={triggerRef}
          onClose={close}
          align={align}
          offset={offset}
          className={cn("min-w-[200px] max-w-[min(420px,calc(100vw-16px))]", menuClassName)}
        >
          <div role="menu" aria-label={ariaLabel} className="flex flex-col gap-1 max-h-[320px] overflow-y-auto">
            {items.map((item, i) => (
              // By position: two items may share a label (e.g. two stores with the same name).
              <Fragment key={`${i}:${item.label}`}>
                {i === firstDestructive && i > 0 && <div role="separator" className="h-px shrink-0 bg-[#ffffff14]" />}
                <button
                  type="button"
                  role={item.selected === undefined ? "menuitem" : "menuitemradio"}
                  aria-checked={item.selected}
                  title={item.label}
                  disabled={item.disabled}
                  onClick={() => {
                    close();
                    item.onSelect();
                  }}
                  className={cn(
                    MENU_ITEM,
                    "flex items-center gap-3 enabled:hover:bg-white/[0.06] disabled:opacity-40 disabled:cursor-not-allowed",
                    item.variant === "destructive" && "text-[#f05c5c]",
                    item.selected && "bg-[#ffffff0f]"
                  )}
                >
                  {item.icon && (
                    // 18px icons (Figma redrew every menu's icons at 18px); a smaller icon is centred in the slot.
                    <span className="size-[18px] shrink-0 flex items-center justify-center">{item.icon}</span>
                  )}
                  <span className="flex-1 min-w-0 truncate">{item.label}</span>
                  {item.selected && (
                    <Image src="/icons/icon-check-white-18-bold.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" />
                  )}
                </button>
              </Fragment>
            ))}
          </div>
        </FloatingPanel>
      )}
    </>
  );
}
