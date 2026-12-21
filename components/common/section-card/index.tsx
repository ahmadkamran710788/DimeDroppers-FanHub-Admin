import { cn } from "@/utils/cn";

interface SectionCardProps {
  /** Optional lettered badge shown before the title (e.g. "A", "B", "C"). */
  badge?: string;
  title?: string;
  /** Shown at the end of the title row, e.g. the "All-day event" toggle on Edit game → Date & time. */
  action?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  className?: string;
  // The redesign's text styles (Schedule's Edit game and Import schedule): the 28/36 "H2 - Subtitle" title and
  // a 24px description line. Other pages keep the 34 / 26px lines until they're redesigned.
  relaxed?: boolean;
}

export default function SectionCard({
  badge,
  title,
  action,
  description,
  children,
  className,
  relaxed = false,
}: SectionCardProps) {
  return (
    <div
      className={cn(
        // `isolate`, not a backdrop blur: behind the card is only the already-blurred page background, so a
        // blur can't be seen but made scrolling stutter. It keeps the stacking context the blur gave.
        "rounded-[8px] p-4 lg:p-6 flex flex-col gap-6 isolate",
        "bg-[rgba(255,255,255,0.06)]",
        className
      )}
    >
      {(title || description) && (
        <div className="flex flex-col gap-2">
          {title && (
            <div className="flex items-center gap-2">
              {badge && (
                // Figma (Import schedule's A / B / C): the circle at the top of the title row and its letter's
                // 24px line 7.5px down, a little below the centre.
                <span className="w-[34px] h-[34px] shrink-0 self-start rounded-full bg-border-subtle flex justify-center pt-[7.5px] text-base font-semibold text-white leading-6">
                  {badge}
                </span>
              )}
              <h3
                className={cn(
                  "flex-1 min-w-0 font-display font-extrabold text-xl lg:text-[28px] uppercase text-white leading-[normal]",
                  relaxed ? "lg:leading-9" : "lg:leading-[34px]"
                )}
              >
                {title}
              </h3>
              {action && <div className="shrink-0">{action}</div>}
            </div>
          )}
          {description && (
            <p className={cn("text-base text-white", relaxed ? "leading-6" : "leading-[26px]")}>{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
