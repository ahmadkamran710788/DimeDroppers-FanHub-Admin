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
}

export default function SectionCard({ badge, title, action, description, children, className }: SectionCardProps) {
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
                <span className="w-[34px] h-[34px] shrink-0 rounded-full bg-border-subtle flex items-center justify-center text-base font-semibold text-white leading-none">
                  {badge}
                </span>
              )}
              <h3 className="flex-1 min-w-0 font-display font-extrabold text-xl lg:text-[28px] uppercase text-white leading-[normal] lg:leading-[34px]">
                {title}
              </h3>
              {action && <div className="shrink-0">{action}</div>}
            </div>
          )}
          {description && (
            <p className="text-base leading-[26px] text-white">{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
