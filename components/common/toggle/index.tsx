"use client";

import { cn } from "@/utils/cn";

interface ToggleProps {
  // Left out for a bare switch (e.g. one per list row); give it an ariaLabel instead.
  label?: string;
  ariaLabel?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Whether the label sits before or after the switch. Defaults to "left". */
  labelPosition?: "left" | "right";
  // Overrides the label text style (e.g. a small muted description).
  labelClassName?: string;
  // "sm" for tight spots such as list rows. Defaults to "md".
  size?: "sm" | "md";
  className?: string;
  // Shown faded and can't be switched, e.g. a setting the backend doesn't save yet.
  disabled?: boolean;
}

// Track, knob and the knob's off / on position per size. The knob slides with a transform, not `left`, so
// switching doesn't re-lay out the page on every frame of the slide (Inventory has dozens of switches).
// Phones get a smaller switch, in proportion with the text beside it.
const SIZES = {
  // Figma "Toggle - Switch": 64×28 track, a 39×24 pill knob 2px in from the edge.
  md: {
    track: "w-16 h-7 max-sm:w-12 max-sm:h-[22px]",
    knob: "top-[2px] left-[2px] w-[39px] h-6 max-sm:w-7 max-sm:h-[18px]",
    off: "translate-x-0",
    on: "translate-x-[21px] max-sm:translate-x-4",
  },
  sm: {
    track: "w-10 h-6 max-sm:w-9 max-sm:h-5",
    knob: "top-[3px] left-[3px] w-[18px] h-[18px] max-sm:top-[2px] max-sm:left-[2px] max-sm:size-4",
    off: "translate-x-0",
    on: "translate-x-4",
  },
};

export default function Toggle({
  label,
  ariaLabel,
  checked,
  onChange,
  labelPosition = "left",
  labelClassName,
  size = "md",
  className,
  disabled = false,
}: ToggleProps) {
  const s = SIZES[size];
  const labelEl = label && <span className={cn("text-base font-medium leading-[1.21] text-white", labelClassName)}>{label}</span>;
  return (
    <label
      className={cn("flex items-center gap-3 max-sm:min-h-6 select-none", disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer", className)}
    >
      {labelPosition === "left" && labelEl}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ? undefined : ariaLabel}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative block shrink-0 rounded-full overflow-hidden transition-colors duration-200",
          s.track,
          checked ? "bg-[#34C759]" : "bg-[#78787833]"
        )}
      >
        <span
          className={cn(
            "absolute rounded-full bg-white transition-transform duration-200",
            s.knob,
            checked ? s.on : s.off
          )}
        />
      </button>
      {labelPosition === "right" && labelEl}
    </label>
  );
}
