"use client";

import { Fragment, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";

// ".branddialog" (Brand kit: wide, its body in two columns) and ".demoModal" (a Partner Offer's mobile preview).
const BOX = { brand: "w-[min(827px,100%)]", demo: "max-h-[97dvh] w-[min(100%,480px)] gs-max-760:max-h-[97dvh]" };
const HEAD = { brand: "", demo: "px-[18px] py-[10px] gs-max-760:px-[18px] gs-max-760:py-[10px]" };
const BODY = { brand: "grid grid-cols-[1fr_1fr] gap-[25px] gs-max-760:block", demo: "bg-[#f4f6fb] px-[8px] pt-[13px] pb-[10px] gs-max-760:px-[8px] gs-max-760:pt-[13px] gs-max-760:pb-[10px]" };

// The library's own dialog (the original's `dialog()` in app.js: a dimmed page with a white box, a title,
// a scrolling body and an optional footer). Help, Brand kit and the Brands, Sports and Partner Offers editor
// use it.
// It is not the browser's <dialog> (that one is the campaign editor's), so it does by hand what the original
// does: the page stops scrolling, focus goes to the first button and stays inside, Escape or a click on the
// dimmed page closes it, and focus returns to where it was.
export default function Sheet() {
  const { sheet, sheetSerial, dismissSheet } = useGraphicsStudio();
  const box = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const scrolled = useRef(0);
  const open = !!sheet;
  const busy = !!sheet?.busy, keepScroll = !!sheet?.keepScroll;
  // While files are being made the dialog can't be closed by hand.
  const close = () => {
    if (!busy) dismissSheet();
  };

  useEffect(() => {
    if (!open) return;
    const lastFocus = document.activeElement as HTMLElement | null;
    document.body.classList.add("gs-dialogopen");
    return () => {
      document.body.classList.remove("gs-dialogopen");
      if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
    };
  }, [open]);

  // Every dialog shown starts at its top with its first button focused, as the original's does (it writes
  // the dialog anew each time).
  useEffect(() => {
    if (!open) return;
    if (body.current) body.current.scrollTop = keepScroll ? scrolled.current : 0;
    box.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [open, sheetSerial, keepScroll]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("dialog")) return;
      if (e.key === "Escape" && !busy) dismissSheet();
      if (e.key === "Tab" && box.current) {
        const els = Array.from(box.current.querySelectorAll<HTMLElement>("button,select,textarea,input")).filter((el) => !(el as HTMLButtonElement).disabled && el.getClientRects().length);
        const first = els[0], last = els.at(-1);
        if (e.shiftKey && e.target === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && e.target === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, busy, dismissSheet]);

  if (!sheet) return null;
  return createPortal(
    // ".shade": a click on the dimmed page itself closes the dialog.
    <div className="fixed inset-0 z-[40] grid place-items-center bg-[#101a3261] p-[14px] [backdrop-filter:blur(3px)]" onClick={(e) => e.target === e.currentTarget && close()}>
      <section ref={box} data-gs-sheet role="dialog" aria-modal="true" aria-labelledby="modalTitle" className={cn("flex max-h-[min(91dvh,960px)] w-[min(462px,100%)] flex-col overflow-hidden rounded-[18px] bg-white [box-shadow:0_18px_80px_#0c172a25] gs-max-760:max-h-[94dvh]", sheet.variant && BOX[sheet.variant])}>
        <div className={cn("flex flex-none items-center justify-between gap-[10px] px-[23px] pt-[17px] pb-[15px] gs-max-760:px-[17px] gs-max-760:py-[13px]", sheet.variant && HEAD[sheet.variant])}>
          <h2 id="modalTitle" className="text-[1.35rem] leading-[1.26] font-bold tracking-[-.035em] [overflow-wrap:anywhere] gs-max-760:text-[1.2rem]">
            {sheet.title}
          </h2>
          {!busy && (
            <StudioButton kind="iconbtn" title="Close dialog" aria-label="Close dialog" onClick={close} className="mr-[-6px]">
              <Icon name="close" />
            </StudioButton>
          )}
        </div>
        <div
          ref={body}
          onScroll={(e) => (scrolled.current = e.currentTarget.scrollTop)}
          className={cn("min-h-0 overflow-auto px-[24px] pt-[4px] pb-[23px] gs-max-760:px-[17px] gs-max-760:pt-[2px] gs-max-760:pb-[16px]", sheet.variant && BODY[sheet.variant])}
        >
          {/* Made anew for every dialog shown: its fields then show the values it was given. */}
          <Fragment key={sheetSerial}>{sheet.body}</Fragment>
        </div>
        {sheet.footer && <div className="flex flex-none items-center justify-end gap-[9px] border-t border-solid border-[#dee2e9] px-[23px] pt-[17px] pb-[15px] gs-max-760:px-[17px] gs-max-760:py-[13px]">{sheet.footer}</div>}
      </section>
    </div>,
    document.body,
  );
}

// ".dialog-footer .btn" on phones.
export const SHEET_BUTTON = "gs-max-760:px-[9px] gs-max-760:text-[.825rem]";
