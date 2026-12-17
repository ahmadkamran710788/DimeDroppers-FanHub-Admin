"use client";

import Image from "next/image";
import { Fragment, useCallback, useRef, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import FloatingPanel, { MENU_ITEM } from "@/components/common/floating-panel";

export interface RowAction {
  label: string;
  onSelect: () => void;
  variant?: "default" | "destructive";
  // 16px icon before the label (Figma's menu uses /icons/menu/edit.svg, copy.svg, trash.svg).
  icon?: ReactNode;
}

interface RowActionsMenuProps {
  items: readonly RowAction[];
  ariaLabel: string;
  className?: string;
  // Replaces the default kebab icon, e.g. a labelled "3 Campaigns" trigger.
  trigger?: ReactNode;
}

export default function RowActionsMenu({ items, ariaLabel, className, trigger }: RowActionsMenuProps) {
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
          // Figma "Row actions": 40px, 1px border inside, 10px corners, 16px kebab at 70% white.
          "size-10 shrink-0 px-2 bg-[#ffffff0f] border border-[#ffffff1f] rounded-[10px] isolate flex items-center justify-center hover:bg-white/[0.12] transition-colors",
          className
        )}
      >
        {trigger ?? <Image src="/icons/icon-kebab.svg" alt="" width={16} height={16} className="size-4" />}
      </button>
      {open && (
        // A long menu (e.g. a sponsor's many store locations) scrolls inside the panel instead of running off
        // the screen, and a long label is cut with "…" (full text on hover), as in the Select and MultiSelect.
        <FloatingPanel
          anchorRef={triggerRef}
          onClose={close}
          className="min-w-[200px] max-w-[min(420px,calc(100vw-16px))]"
        >
          <div role="menu" aria-label={ariaLabel} className="flex flex-col gap-1 max-h-[320px] overflow-y-auto">
            {items.map((item, i) => (
              // By position: two items may share a label (e.g. two stores with the same name).
              <Fragment key={`${i}:${item.label}`}>
                {i === firstDestructive && i > 0 && <div role="separator" className="h-px shrink-0 bg-[#ffffff14]" />}
                <button
                  type="button"
                  role="menuitem"
                  title={item.label}
                  onClick={() => {
                    close();
                    item.onSelect();
                  }}
                  className={cn(
                    MENU_ITEM,
                    "flex items-center gap-3 hover:bg-white/[0.06]",
                    item.variant === "destructive" && "text-[#f05c5c]"
                  )}
                >
                  {item.icon && <span className="size-4 shrink-0 flex items-center justify-center">{item.icon}</span>}
                  <span className="min-w-0 truncate">{item.label}</span>
                </button>
              </Fragment>
            ))}
          </div>
        </FloatingPanel>
      )}
    </>
  );
}
