"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import Button from "@/components/common/button";
import { cn } from "@/utils/cn";

interface WizardFooterProps {
  onBack?: () => void;
  // Label for the left-hand button (e.g. "Cancel" on the Add Team form).
  backLabel?: string;
  // Extra utilities for the left-hand button, e.g. Add Recognition's 24px side padding (Figma 14.3).
  backClassName?: string;
  onSaveExit?: () => void;
  // Optional so a page can show just Back / Save & Exit (e.g. Schedule → Import Schedule).
  primaryLabel?: string;
  onPrimary?: () => void;
  primaryDisabled?: boolean;
  // Optional extra action before the primary one (e.g. "Preview on Fan App").
  secondaryLabel?: string;
  secondaryIcon?: ReactNode;
  onSecondary?: () => void;
  secondaryDisabled?: boolean;
  // The extra action's look: "primary" (default, steel blue) or "glass" (Figma's grey "Save Draft", Add Recognition 14.3c).
  secondaryVariant?: "primary" | "glass";
  primaryIcon?: ReactNode;
  primaryIconPosition?: "start" | "end";
  // Extra utilities for the primary button, e.g. Edit game's fixed 177px "Save changes".
  primaryClassName?: string;
  // Red text action beside the left-hand button, e.g. Edit game's "Delete game" (with Figma's trash icon).
  destructiveLabel?: string;
  onDestructive?: () => void;
  // Shows the red action faded and unclickable, e.g. Edit team's "Delete team" before the API has it.
  destructiveDisabled?: boolean;
  // Leave room for the 240px desktop sidebar. False on full-screen pages (Setup Wizard).
  withSidebar?: boolean;
}

export default function WizardFooter({
  onBack,
  backLabel = "Back",
  backClassName,
  onSaveExit,
  primaryLabel,
  onPrimary,
  primaryDisabled,
  secondaryLabel,
  secondaryIcon,
  onSecondary,
  secondaryDisabled,
  secondaryVariant = "primary",
  primaryIcon,
  primaryIconPosition,
  primaryClassName,
  destructiveLabel,
  onDestructive,
  destructiveDisabled,
  withSidebar = true,
}: WizardFooterProps) {
  // Three or more buttons don't fit on a phone's line: there the primary one takes its own row over the others.
  const tall = [onBack, destructiveLabel, onSaveExit, secondaryLabel, primaryLabel].filter(Boolean).length > 2;
  const group = tall && "max-sm:contents";
  const cell = tall && "max-sm:w-full max-sm:px-2 max-sm:whitespace-nowrap";
  return (
    <>
      {/* The taller bar's extra room at the end of the page. */}
      {tall && <div aria-hidden className="h-8 sm:hidden" />}
      <div
        className={cn(
          // Figma "Bottom action bar": 80px, a 1px top highlight, Cancel (glass) on the left and the CTA on the right.
          "fixed bottom-0 left-0 right-0 z-20 h-20 flex items-center justify-between px-4 lg:px-10 bg-[rgba(11,28,45,0.01)] backdrop-blur-[24px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]",
          tall && "max-sm:h-auto max-sm:py-4 max-sm:grid max-sm:grid-cols-2 max-sm:gap-3",
          withSidebar && "lg:left-[240px]"
        )}
      >
        <div className={cn("flex items-center gap-4", group)}>
          {onBack ? (
            <Button variant="glass" label={backLabel} onClick={onBack} className={cn(backClassName, cell)} />
          ) : (
            <span className="max-sm:hidden" />
          )}
          {destructiveLabel && onDestructive && (
            <Button
              variant="text"
              label={destructiveLabel}
              icon={<Image src="/icons/icon-trash-red-24.svg" alt="" width={24} height={24} className="size-6" />}
              onClick={onDestructive}
              disabled={destructiveDisabled}
              // Figma: a 48px frame (12px padding round the 24px icon and line) drawn 2px below the centre line.
              className="h-12 p-3 translate-y-0.5 max-sm:translate-y-0 max-sm:w-full max-sm:px-1 max-sm:whitespace-nowrap text-base font-medium leading-6 text-[#ff5c5c] enabled:hover:text-[#ff7a7a] disabled:opacity-40 disabled:cursor-not-allowed"
            />
          )}
        </div>
        <div className={cn("flex gap-4", group)}>
          {onSaveExit && <Button className={cn("cursor-pointer", cell)} variant="glass" label="Save & Exit" onClick={onSaveExit} />}
          {secondaryLabel && onSecondary && (
            <Button
              variant={secondaryVariant}
              label={secondaryLabel}
              icon={secondaryIcon}
              onClick={onSecondary}
              disabled={secondaryDisabled}
              className={cn(secondaryVariant === "glass" && "px-6", cell)}
            />
          )}
          {primaryLabel && onPrimary && (
            <Button
              variant="cta"
              label={primaryLabel}
              icon={primaryIcon}
              iconPosition={primaryIconPosition}
              onClick={onPrimary}
              disabled={primaryDisabled}
              className={cn(primaryClassName, cell, tall && "max-sm:order-first max-sm:col-span-2")}
            />
          )}
        </div>
      </div>
    </>
  );
}
