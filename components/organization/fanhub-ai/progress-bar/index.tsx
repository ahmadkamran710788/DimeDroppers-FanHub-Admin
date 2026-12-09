import type { Progress } from "@/components/organization/fanhub-ai/item-summary";
import { cn } from "@/utils/cn";

interface ProgressBarProps {
  progress: Progress;
  // E.g. "Raised", read out with the numbers.
  label: string;
  className?: string;
}

// How far a goal is along: "$778.00 of $1,000.00" over the percentage, then the bar.
export default function ProgressBar({ progress, label, className }: ProgressBarProps) {
  const percent = Math.round(progress.percent);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-white">
          <span className="font-semibold">{progress.current}</span>
          <span className="text-white/60">{` of ${progress.goal}`}</span>
        </span>
        <span className="text-white/60 tabular-nums">{`${percent}%`}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 rounded-full bg-white/10 overflow-hidden"
      >
        <div className="h-full rounded-full [background:var(--gradient-cta)]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
