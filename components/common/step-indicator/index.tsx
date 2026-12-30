import { Fragment } from "react";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

export interface Step {
  title: string;
  subtitle?: string;
}

interface StepIndicatorProps {
  steps: Step[];
  // Zero-based index of the step in progress; earlier steps read as done.
  current: number;
  className?: string;
  // "circles" (default): numbered circles joined by lines, with subtitles. "pills": Figma's "Stepper" (Add
  // Recognition 14.3): a full-width row of 56px pills, steel blue up to the current one, joined by 50px rules.
  variant?: "circles" | "pills";
}

// Figma "Stepper": pills share the row (16px gaps round each 50px rule); each holds a 40px 20%-white circle with
// the number and the title, 8px apart, inside 8px padding. On phones only the step in progress shows its title; the others are their number.
function PillSteps({ steps, current, className }: Omit<StepIndicatorProps, "variant">) {
  return (
    <ol className={cn("flex items-center gap-4 max-md:gap-2", className)}>
      {steps.map((step, i) => (
        <Fragment key={step.title}>
          {i > 0 && <li aria-hidden className="w-[50px] h-0.5 shrink-0 bg-white/20 max-md:w-auto max-md:flex-1 max-md:min-w-1" />}
          <li
            aria-current={i === current ? "step" : undefined}
            className={cn("flex-1 min-w-0 p-2 rounded-[49px] flex items-center gap-2 max-md:flex-none max-md:p-1", i <= current ? "bg-steel-blue" : "bg-[#ffffff33]")}
          >
            <span className="size-10 max-md:size-8 shrink-0 rounded-full bg-white/20 flex items-center justify-center text-base font-semibold leading-6 text-white">
              {i + 1}
            </span>
            <span className={cn("min-w-0 truncate text-base font-semibold leading-6 text-white", i === current ? "max-md:pr-2" : "max-md:hidden")}>{step.title}</span>
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

// Numbered progress steps joined by lines (e.g. Category → Template → Customize → Publish).
export default function StepIndicator({ steps, current, className, variant = "circles" }: StepIndicatorProps) {
  if (variant === "pills") return <PillSteps steps={steps} current={current} className={className} />;
  return (
    <ol className={cn("flex flex-wrap items-center gap-x-4 gap-y-3", className)}>
      {steps.map((step, i) => {
        const active = i === current;
        const done = i < current;
        return (
          <Fragment key={step.title}>
            {i > 0 && (
              <li
                aria-hidden
                className={cn("hidden md:block flex-1 min-w-6 max-w-24 h-px", i <= current ? "bg-[#A855F7]" : "bg-white/25")}
              />
            )}
            <li className="flex items-center gap-3" aria-current={active ? "step" : undefined}>
              <span
                className={cn(
                  "size-10 shrink-0 rounded-full flex items-center justify-center text-lg font-semibold",
                  active || done ? "text-white" : "border border-white/30 bg-white/[0.06] text-white"
                )}
                style={active || done ? { background: "linear-gradient(135deg,#8B5CF6,#A855F7)" } : undefined}
              >
                {done ? <Check className="size-5" strokeWidth={3} /> : i + 1}
              </span>
              <span className="flex flex-col">
                <span className={cn("text-sm font-medium", active ? "text-[#C084FC]" : "text-white")}>{step.title}</span>
                {step.subtitle && <span className="text-xs text-white/60">{step.subtitle}</span>}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
