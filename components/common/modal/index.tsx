"use client";

import { cn } from "@/utils/cn";
import { useEffect, useEffectEvent } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  // "light" (default): the white popup. "dark": the redesign's dark form dialog (600px, e.g. Edit organization & team).
  variant?: "light" | "dark";
}

export default function Modal({ isOpen, onClose, title, children, className, variant = "light" }: ModalProps) {
  const dark = variant === "dark";
  // Callers pass a new onClose on every render (often every keystroke); read through an effect event,
  // it doesn't re-attach the listener and re-lock the page each time. A closed modal leaves the page's
  // scroll lock alone, so it can't unlock the page under another modal that is open.
  const close = useEffectEvent(() => onClose());
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Portalled to <body>: a blurred or transformed ancestor would otherwise become the
  // containing block for `fixed`, pinning the popup to that panel instead of the viewport.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Tint only: a full-screen backdrop blur over the page's own blurs made every repaint under an open modal slow. */}
      <div
        className="absolute inset-0 bg-[#000000b3]"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-10 w-full flex flex-col gap-6",
          dark
            ? // The 1px border adds to the 32px padding (content 33px from the edge), as in Figma.
              "max-w-[min(600px,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] overflow-y-auto items-stretch rounded-[16px] p-8 bg-[#13141a] border border-[#ffffff1a] shadow-[0px_24px_64px_0px_#00000080]"
            : // On phones a popup taller than the screen scrolls inside itself.
              "max-w-[min(402px,calc(100vw-2rem))] max-sm:max-h-[calc(100dvh-2rem)] max-sm:overflow-y-auto items-center rounded-[24px] p-6 bg-white",
          className
        )}
      >
        {title && (
          <h2
            className={cn(
              "w-full font-display font-extrabold text-[28px] uppercase",
              dark ? "text-white leading-9" : "text-midnight-navy leading-tight"
            )}
          >
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
