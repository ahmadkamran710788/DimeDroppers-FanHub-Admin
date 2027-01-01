import Image from "next/image";
import { cn } from "@/utils/cn";
import { Check } from "lucide-react";

interface CheckboxProps {
  checked: boolean;
  // Some-but-not-all selected (e.g. a "Select All" row) — renders a filled square.
  indeterminate?: boolean;
  // "blue": 24px steel-blue box (Setup Wizard). "violet": 22px purple box (sponsor pages).
  // "white": 16px white box with a navy tick.
  // "gradient": 24px box, the CTA gradient when ticked, a 1.5px #ffffff66 outline when not (Communications, Figma 7.4).
  // "light": 20px box with 4px corners, the CTA gradient and an 18px white tick when ticked, a 1.5px #ffffff66 outline
  // when not (Buy Tickets 10.3 / 10.4 "Checkbox · On / Off").
  // "solid": Figma's "Interface / Checkbox_Check" icon: an 18px white square with the tick cut out, in a 24px slot
  // (Engagement, Figma 13.x). Unticked it is the same square as a 2px white outline.
  // "gradient-sm": 20px box with 4px corners, the CTA gradient and a 14px white tick when ticked, a 1.5px white
  // outline when not (Fan Wall photos and the reject dialog, Figma 14.2; pass a border colour to change the outline).
  variant?: "blue" | "violet" | "white" | "gradient" | "gradient-sm" | "light" | "solid";
  className?: string;
}

// Box size and on/off colors of the variants that share the white tick.
const BOX_STYLES = {
  blue: {
    box: "w-6 h-6 rounded border-2",
    on: "bg-steel-blue border-steel-blue",
    off: "border-[rgba(255,255,255,0.3)] bg-transparent",
  },
  violet: {
    box: "w-[22px] h-[22px] rounded-[6px] border",
    on: "bg-[#6a4be6] border-[#6a4be6]",
    off: "border-[1.5px] border-[#666] bg-transparent",
  },
};

// Visual-only checkbox; the clickable element (button/label) is owned by the caller.
export default function Checkbox({ checked, indeterminate = false, variant = "blue", className }: CheckboxProps) {
  const on = checked || indeterminate;

  if (variant === "white") {
    return (
      <span
        className={cn(
          "w-4 h-4 rounded-[3px] shrink-0 flex items-center justify-center border transition-colors",
          on ? "bg-white border-white" : "border-white/70 bg-transparent",
          className
        )}
      >
        {checked && <Check className="w-3 h-3 text-midnight-navy" strokeWidth={3.5} />}
        {!checked && indeterminate && <span className="w-2 h-2 rounded-[1px] bg-midnight-navy" />}
      </span>
    );
  }

  if (variant === "light") {
    return (
      <span
        className={cn(
          "size-5 rounded-[4px] shrink-0 flex items-center justify-center transition-colors",
          !on && "border-[1.5px] border-[#ffffff66]",
          className
        )}
        style={on ? { backgroundImage: "var(--gradient-cta-button)", backgroundSize: "100% 100%" } : undefined}
      >
        {checked && <Image src="/icons/icon-check-white-24.svg" alt="" width={18} height={18} className="size-[18px]" />}
        {!checked && indeterminate && <span className="size-2 rounded-[1px] bg-white" />}
      </span>
    );
  }

  if (variant === "gradient") {
    return (
      <span
        className={cn(
          "size-6 rounded-[4px] shrink-0 flex items-center justify-center transition-colors",
          !on && "border-[1.5px] border-[#ffffff66]",
          className
        )}
        style={on ? { backgroundImage: "var(--gradient-cta-button)", backgroundSize: "100% 100%" } : undefined}
      >
        {checked && <Image src="/icons/icon-check-white-24.svg" alt="" width={18} height={18} />}
        {!checked && indeterminate && <span className="w-2.5 h-2.5 rounded-[2px] bg-white" />}
      </span>
    );
  }

  if (variant === "gradient-sm") {
    return (
      <span
        className={cn(
          "size-5 rounded-[4px] shrink-0 flex items-center justify-center transition-colors",
          on ? "border-0" : "border-[1.5px] border-white",
          className
        )}
        style={on ? { backgroundImage: "var(--gradient-cta-button)", backgroundSize: "100% 100%" } : undefined}
      >
        {checked && <Image src="/icons/icon-check-white-14.svg" alt="" width={14} height={14} className="size-3.5" />}
        {!checked && indeterminate && <span className="size-2 rounded-[1px] bg-white" />}
      </span>
    );
  }

  if (variant === "solid") {
    return (
      <span className={cn("size-6 shrink-0 flex items-center justify-center", className)}>
        {checked ? (
          <Image src="/icons/icon-checkbox-check-24.svg" alt="" width={24} height={24} className="size-6" />
        ) : (
          <span className="size-[18px] rounded-[4px] border-2 border-white flex items-center justify-center">
            {indeterminate && <span className="w-2 h-0.5 rounded-full bg-white" />}
          </span>
        )}
      </span>
    );
  }

  const style = BOX_STYLES[variant];
  return (
    <span
      className={cn(
        style.box,
        "shrink-0 flex items-center justify-center transition-colors",
        on ? style.on : style.off,
        className
      )}
    >
      {checked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
      {!checked && indeterminate && <span className="w-2.5 h-2.5 rounded-[2px] bg-white" />}
    </span>
  );
}
