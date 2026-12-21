"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Button from "@/components/common/button";
import { cn } from "@/utils/cn";

interface FiltersPopoverProps {
  // The filter fields (Selects with labels), stacked 16px apart.
  children: ReactNode;
  // How many filters are set; the trigger keeps its pink border while any are.
  activeCount?: number;
  // "Clear all" in the header.
  onClear: () => void;
  // The CTA, e.g. "Show 12 games". Closes the popover after calling onApply.
  applyLabel: string;
  onApply: () => void;
  // Cancel closes the popover; pass this to also undo unsaved choices.
  onCancel?: () => void;
  // Called as the popover opens, e.g. to start the fields from the applied filters.
  onOpen?: () => void;
  // Which edge of the trigger the panel lines up with.
  align?: "left" | "right";
  // The trigger's 1px stroke while the panel is open: pink (Schedule) or white (Buy Tickets 10.1b). Filters set while
  // it is closed keep the pink stroke either way.
  openStroke?: "pink" | "white";
  className?: string;
}

// Figma "Filters" button + "Filters popover" (Schedule): a glass trigger with the filter icon, opening a
// 360px dark panel with a FILTERS header, the fields, and Cancel / apply.
export default function FiltersPopover({
  children,
  activeCount = 0,
  onClear,
  applyLabel,
  onApply,
  onCancel,
  onOpen,
  align = "right",
  openStroke = "pink",
  className,
}: FiltersPopoverProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Element;
      if (ref.current?.contains(target)) return;
      // A Select inside the panel opens its options in a portal; picking one isn't an outside click.
      if (target.closest?.("[data-floating-panel]")) return;
      setOpen(false);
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

  const cancel = () => {
    onCancel?.();
    setOpen(false);
  };

  return (
    <div ref={ref} className={cn("relative shrink-0", className)}>
      <Button
        variant="glass"
        label="Filters"
        icon={<Image src="/icons/icon-filter.svg" alt="" width={24} height={24} className="size-6" />}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        // Figma: 112px wide, icon and label from the left; a 1px pink stroke while open or filtering, drawn
        // inside the box (a ring, not a border) so the icon stays 12px from the edge.
        className={cn(
          "w-[112px] justify-start",
          open && openStroke === "white"
            ? "ring-1 ring-inset ring-white"
            : (open || activeCount > 0) && "ring-1 ring-inset ring-[#ff34bf]"
        )}
      />
      {open && (
        <div
          role="dialog"
          aria-label="Filters"
          className={cn(
            "absolute top-full mt-2 z-30 w-[360px] max-w-[calc(100vw-2rem)] flex flex-col gap-4 p-6",
            "bg-[#1c1c22] border border-[#ffffff1f] rounded-[16px] shadow-[0px_12px_32px_0px_#00000073]",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          <div className="flex items-center gap-2">
            {/* Figma "H2 - Subtitle" 28/36 and "Small Body" 14/20. */}
            <h2 className="flex-1 min-w-0 font-display font-extrabold text-[28px] leading-9 uppercase text-white">Filters</h2>
            <Button variant="text" size="sm" label="Clear all" onClick={onClear} className="text-sm font-normal leading-5 text-[#a8a8b3]" />
          </div>
          {children}
          <div className="flex items-start justify-end gap-4 pt-2">
            <Button variant="glass" label="Cancel" onClick={cancel} className="w-[124px] shrink-0" />
            <Button
              variant="cta"
              label={applyLabel}
              onClick={() => {
                onApply();
                setOpen(false);
              }}
              // Figma: the CTA takes the rest of the row (170px) with its label centred on one line, so a longer
              // one like "Show 12 requests" fits too.
              className="flex-1 px-4 whitespace-nowrap"
            />
          </div>
        </div>
      )}
    </div>
  );
}
