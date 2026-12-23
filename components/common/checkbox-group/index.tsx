"use client";

import Checkbox from "@/components/common/checkbox";
import { cn } from "@/utils/cn";

interface CheckboxGroupProps<T extends string> {
  label: string;
  options: readonly T[];
  // Currently selected options (any number).
  value: T[];
  onChange: (value: T[]) => void;
  error?: string;
  // "dark" (default): chips on dark cards. "light": navy text chips inside a white modal. "outline": Figma's
  // Fundraising "Purpose" chips (1381:10876): 50px, a 1px 12% border on a 4% fill, 8px apart, the 20px outlined box.
  variant?: "dark" | "light" | "outline";
  className?: string;
}

// Labelled multi-select: a wrapping row of checkbox chips.
export default function CheckboxGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  variant = "dark",
  className,
}: CheckboxGroupProps<T>) {
  const light = variant === "light";
  const outline = variant === "outline";
  const toggle = (option: T) =>
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);

  return (
    <fieldset className={cn("flex flex-col gap-2", className)}>
      <legend className={cn("mb-2 text-base font-medium", light ? "text-midnight-navy" : "text-white")}>{label}</legend>
      <div className={cn("flex flex-wrap", outline ? "gap-2" : "gap-3")}>
        {options.map((option) => {
          const checked = value.includes(option);
          return (
            <button
              key={option}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggle(option)}
              className={cn(
                "h-12 px-4 rounded-[8px] flex items-center gap-2 text-base font-medium transition-colors",
                "border-2",
                outline
                  ? cn(
                      "h-[50px] border leading-6 text-white",
                      checked ? "bg-[#ffffff14] border-[#ffffff4d]" : "bg-[#ffffff0a] border-[#ffffff1f] hover:bg-[#ffffff14]"
                    )
                  : light
                  ? checked
                    ? "bg-steel-blue/10 border-steel-blue text-midnight-navy"
                    : "bg-[#F5F6F8] border-[rgba(11,28,45,0.12)] text-midnight-navy hover:border-steel-blue/50"
                  : checked
                    ? "bg-white/15 border-steel-blue text-white"
                    : "bg-white/5 border-white/15 text-white hover:bg-white/10",
                error && !checked && "border-error"
              )}
            >
              <Checkbox
                checked={checked}
                variant={outline ? "light" : undefined}
                className={light && !checked ? "border-midnight-navy/30" : undefined}
              />
              {option}
            </button>
          );
        })}
      </div>
      {error && <p className="text-sm text-error">{error}</p>}
    </fieldset>
  );
}
