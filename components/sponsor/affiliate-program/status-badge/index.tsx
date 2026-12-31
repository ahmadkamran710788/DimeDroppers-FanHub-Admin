import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { TONES, type Tone } from "@/components/sponsor/affiliate-program/styles";

interface StatusBadgeProps {
  label: string;
  tone: Tone;
  // A small lucide icon before the label (e.g. a spinner while merchant IDs are being checked).
  icon?: ReactNode;
  className?: string;
}

// A status as a small rounded badge (an offer's "Live", a card purchase's "Credited", an invoice's "Paid").
export default function StatusBadge({ label, tone, icon, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap",
        // On phones a long label wraps inside its card.
        icon ? "inline-flex items-center gap-1.5" : "max-sm:inline-block",
        "max-sm:max-w-full max-sm:px-2 max-sm:py-0.5 max-sm:whitespace-normal max-sm:rounded-xl",
        TONES[tone],
        className
      )}
    >
      {icon}
      {label}
    </span>
  );
}
