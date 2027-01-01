"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";

// The studio's dialog: the browser's own <dialog>, as in the original (its top layer, backdrop, Escape and
// focus handling come with it). There is one; showing another replaces what it holds. It sits on <body>.
//
// Classes other components reuse inside a dialog's body.
// ".choice": a wide button with an icon, a title and a small second line.
export const CHOICE =
  "w-full gap-[12px] rounded-[11px] border border-solid border-[color:var(--gs-line)] p-[14px] text-left whitespace-normal ![justify-content:start] [overflow-wrap:anywhere] [&:hover:not(:disabled)]:text-[color:var(--gs-blue)] [&:hover]:border-[#bccdfb] [&:hover]:bg-[#f6f8fe]";
export const CHOICE_ICON = "text-[color:var(--gs-blue)]";
export const CHOICE_SMALL = "mt-[3px] block text-[13px] font-normal text-[#626b7a]";
// ".actions": the buttons at the end of a dialog.
export const ACTIONS = "mt-[4px] flex flex-wrap justify-end gap-[10px]";
// "dialog .body p".
export const DIALOG_TEXT = "text-[.94rem] leading-[1.6] text-[#495362]";

export default function StudioDialog() {
  const { dialog, closeDialog, busy, campaign } = useGraphicsStudio();
  const ref = useRef<HTMLDialogElement>(null);
  const serial = dialog?.serial, error = dialog?.error, phone = !!dialog?.phone;

  // A new dialog opens as a modal from its top; none closes it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (serial === undefined) {
      if (el.open) el.close();
      return;
    }
    if (el.open) el.close();
    el.showModal();
    el.scrollTop = 0;
  }, [serial]);
  // A problem is shown at the top: scroll back to it.
  useEffect(() => {
    if (error && ref.current) ref.current.scrollTop = 0;
  }, [error]);

  return createPortal(
    // A click on the backdrop closes it; Escape is the dialog's own "cancel".
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy.current) closeDialog();
      }}
      onClick={(e) => {
        const el = ref.current;
        if (!el || e.target !== el || busy.current) return;
        const b = el.getBoundingClientRect();
        if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) closeDialog();
      }}
      className={cn(
        "m-auto max-h-[92dvh] w-[min(475px,95vw)] rounded-[18px] border-none p-0 text-[color:var(--gs-ink)] [box-shadow:0_30px_100px_#09132644] [overscroll-behavior:contain] backdrop:bg-[#0a14245e] backdrop:[backdrop-filter:blur(3px)]",
        // "dialog:has(.phone)": the mobile preview, which fills the screen on a phone.
        phone && "max-h-[98dvh] w-[min(432px,97vw)] gs-max-670:h-[100dvh] gs-max-670:max-h-[100dvh] gs-max-670:w-full gs-max-670:max-w-full gs-max-670:overflow-hidden gs-max-670:rounded-none gs-max-670:bg-[#090b0f] gs-max-670:text-white",
      )}
    >
      {dialog && (
        <>
          <div className={cn("sticky top-0 z-[4] flex items-center justify-between gap-[12px] border-b border-solid border-[color:var(--gs-line)] bg-white pt-[16px] pr-[20px] pb-[13px] pl-[24px]", phone && "gs-max-670:border-[#30353f] gs-max-670:bg-[#131722] gs-max-670:px-[14px] gs-max-670:py-[8px]")}>
            <h2 className={cn("text-[1.35rem] leading-[1.26] font-bold tracking-[-.035em]", phone && "gs-max-670:text-[17px]")}>{dialog.title}</h2>
            <StudioButton kind="iconbtn" hidden={dialog.hideClose} title="Close" aria-label="Close" onClick={closeDialog} className={cn(phone && "gs-max-670:text-[#cfd4df]")}>
              <Icon name="close" />
            </StudioButton>
          </div>
          <div className={cn("grid min-w-0 grid-cols-[100%] gap-[17px] px-[24px] py-[22px]", phone && "gs-max-670:gap-0 gs-max-670:p-0")}>
            {/* ".error" has its red only in the campaign editor's stylesheet, as in the original. */}
            {dialog.error && <p className={cn(DIALOG_TEXT, campaign && "font-semibold !text-[#b12d45]")}>{dialog.error}</p>}
            {dialog.body}
          </div>
        </>
      )}
    </dialog>,
    document.body,
  );
}
