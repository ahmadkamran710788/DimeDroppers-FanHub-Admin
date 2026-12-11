"use client";

import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";

interface CheckFieldProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  // The sentence beside the box; clicking it ticks the box too.
  label: ReactNode;
  // The box's name for screen readers when `label` isn't plain text.
  ariaLabel?: string;
  error?: string;
  disabled?: boolean;
  // "start" (default): the box sits by the sentence's first line. "center": by the middle of a taller label, such
  // as a row with a logo and two lines.
  align?: "start" | "center";
  className?: string;
  labelClassName?: string;
}

// A violet checkbox with its sentence ("I accept the agreement"), on a dark card. The box is a Button with the
// checkbox role, so it's reachable by keyboard; the sentence is its <label>.
export default function CheckField({
  id,
  checked,
  onChange,
  label,
  ariaLabel,
  error,
  disabled = false,
  align = "start",
  className,
  labelClassName,
}: CheckFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className={cn("flex gap-1.5", align === "center" ? "items-center" : "items-start")}>
        <Button
          id={id}
          size="icon"
          icon={<Checkbox variant="violet" checked={checked} />}
          role="checkbox"
          aria-checked={checked}
          aria-label={ariaLabel ?? (typeof label === "string" ? label : "Tick to agree")}
          onClick={() => onChange(!checked)}
          disabled={disabled}
          className="size-10 -ml-[9px] -my-[8px] shrink-0 bg-transparent backdrop-blur-none"
        />
        <label
          htmlFor={id}
          className={cn(
            "text-[15px] leading-[1.45] text-[#e5e5e5]",
            disabled ? "opacity-60" : "cursor-pointer",
            labelClassName
          )}
        >
          {label}
        </label>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
