"use client";

import { cn } from "@/utils/cn";

interface SegmentedControlProps<T extends string> {
  options: readonly T[];
  active: T;
  onChange: (option: T) => void;
  ariaLabel: string;
  // "gradient" (default): CTA-gradient active pill. "light": white active pill with dark text.
  // "pills": Figma's "Segment item"s 8px apart with no track: 40px, 16px in, the open one white with #0d0d12 text.
  variant?: "gradient" | "light" | "pills";
  // Stretch to the container with equal-width segments.
  fullWidth?: boolean;
  // "lg": taller segments with larger, semibold labels (e.g. primary content switches).
  size?: "md" | "lg";
  className?: string;
}

// Pill switch for sections or sub-views. Visually distinct from the underlined Tabs.
export default function SegmentedControl<T extends string>({
  options,
  active,
  onChange,
  ariaLabel,
  variant = "gradient",
  fullWidth = false,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  const light = variant === "light";
  if (variant === "pills") {
    return (
      <div role="tablist" aria-label={ariaLabel} className={cn("flex flex-wrap gap-2", className)}>
        {options.map((option) => {
          const isActive = option === active;
          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(option)}
              className={cn(
                "h-10 px-4 rounded-[20px] text-base font-medium leading-6 whitespace-nowrap transition-colors",
                isActive ? "bg-white text-[#0d0d12]" : "text-white hover:bg-white/10"
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "p-1 gap-1 rounded-full isolate",
        fullWidth ? "flex w-full" : "inline-flex self-start",
        light ? "bg-white/5" : "bg-white/10",
        className
      )}
    >
      {options.map((option) => {
        const isActive = option === active;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option)}
            className={cn(
              "rounded-full font-medium transition-colors whitespace-nowrap",
              size === "lg" ? "h-12 px-6 text-lg font-semibold max-sm:h-10 max-sm:px-4 max-sm:text-base" : light ? "h-11 px-6 text-base max-sm:h-10 max-sm:px-4" : "h-9 px-5 text-sm",
              fullWidth && "flex-1",
              isActive
                ? light
                  ? "bg-white text-midnight-navy font-semibold"
                  : "text-white"
                : "text-white/80 hover:text-white"
            )}
            style={isActive && !light ? { background: "var(--gradient-cta)" } : undefined}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
