import { Fragment } from "react";
import { cn } from "@/utils/cn";

interface CampaignStepperProps {
  steps: readonly { title: string }[];
  // Zero-based index of the step in progress; it and the steps before it are filled.
  current: number;
  className?: string;
}

// Figma 15.4a–e "Stepper": the pills share the row, 8px round each 24px 20%-white rule. A pill has 8px padding, a 40px
// 20%-white circle with the number and the title 8px after it; done and current pills take the blue-to-pink gradient,
// the rest 20% white. Under 1280 (where five titles no longer fit) only the current pill keeps its title; phones
// halve the gaps.
// (StepIndicator's "pills" variant is Add Recognition's steel-blue stepper with 50px rules and 16px gaps.)
export default function CampaignStepper({ steps, current, className }: CampaignStepperProps) {
  return (
    <ol className={cn("flex items-center gap-2 max-sm:gap-1", className)}>
      {steps.map((step, i) => {
        const active = i === current;
        return (
          <Fragment key={step.title}>
            {i > 0 && <li aria-hidden className="w-6 h-0.5 shrink-0 bg-white/20 max-xl:flex-1 max-xl:min-w-2 max-sm:min-w-1" />}
            <li
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex-1 min-w-0 p-2 rounded-[49px] flex items-center gap-2",
                !active && "max-xl:flex-none",
                active && "max-xl:flex-none max-xl:pr-4 max-sm:p-1 max-sm:pr-3",
                !active && "max-sm:p-1",
                i <= current ? "bg-linear-to-r from-[#638bfe] to-[#ff34bf]" : "bg-[#ffffff33]"
              )}
            >
              <span className="size-10 max-sm:size-8 shrink-0 rounded-full bg-white/20 flex items-center justify-center text-base font-semibold leading-6 text-white">
                {i + 1}
              </span>
              <span className={cn("min-w-0 truncate text-base font-semibold leading-6 text-white", !active && "max-xl:hidden")}>
                {step.title}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
