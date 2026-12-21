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
  // "light": 20px box, white with a navy 18px tick when ticked, a 1.5px #ffffff66 outline when not (Buy Tickets 10.3).
  variant?: "blue" | "violet" | "white" | "gradient" | "light";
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
          on ? "bg-white" : "border-[1.5px] border-[#ffffff66]",
          className
        )}
      >
        {checked && <Image src="/icons/icon-check-navy-18.svg" alt="" width={18} height={18} className="size-[18px]" />}
        {!checked && indeterminate && <span className="size-2 rounded-[1px] bg-midnight-navy" />}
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
