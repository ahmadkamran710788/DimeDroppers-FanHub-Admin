"use client";

import { createPortal } from "react-dom";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";

// "#toast" in the library (style.css): centred with `translate`.
const LIBRARY =
  "pointer-events-none fixed bottom-[24px] left-1/2 z-[80] max-w-[min(420px,90%)] rounded-[12px] bg-[#171d2b] px-[18px] py-[12px] text-center text-[.915rem] text-white opacity-0 [box-shadow:0_2px_9px_#0002] [transition:opacity_.18s] [translate:-50%_0]";
// "#toast" while the campaign editor is open (campaign-editor.css): it slides up 12px as it appears.
const EDITOR =
  "pointer-events-none fixed bottom-[24px] left-1/2 z-[11] w-max max-w-[min(500px,95vw)] rounded-[10px] bg-[#182237] px-[20px] py-[13px] text-[14px] text-white opacity-0 [box-shadow:0_3px_16px_#0d142830] [transform:translate(-50%,12px)] [transition:.14s]";

// The studio's message at the bottom of the page ("Saved in this browser."). It keeps its last text while it
// fades out, as the original does. Like the original's it sits on <body>, beside the studio, not inside it.
//
// The original has one box and two ways to show it: the library's class (`visible`) and the campaign editor's
// (`show`). Each is styled by a different stylesheet, so a campaign message shown over the library (after
// "Export all 14") is shifted by both — kept as it is.
export default function Toast() {
  const { toast, campaign } = useGraphicsStudio();
  const shown = toast.visible;
  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className={cn(
        campaign ? EDITOR : LIBRARY,
        shown && toast.kind === "show" && "opacity-100 [transform:translate(-50%,0)]",
        // The library's class has no rule in the editor's stylesheet.
        shown && toast.kind === "visible" && !campaign && "opacity-100",
      )}
    >
      {toast.text}
    </div>,
    document.body,
  );
}
