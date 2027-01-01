import { cn } from "@/utils/cn";

interface StatusPillProps {
  label: string;
  /** Fill background utility, e.g. "bg-success" / "bg-white/30". */
  color: string;
  /** Override height/padding on the pill (e.g. "h-5 px-2"). */
  className?: string;
  /** Override the label text utilities (e.g. "text-[11px] capitalize"). */
  textClassName?: string;
}

/**
 * Filled status pill: colored background + navy text, as in the Schedule table ("Scheduled").
 * Figma: 24px tall (20px on phones), 8px side padding, Inter Medium 14/16 ("Caption Button", 12px before the Dec
 * 2026 update). Pass className/textClassName to reproduce other sizings (e.g. the exposure modal's smaller badge); a
 * text size passed there drops the 16px line height (tailwind-merge), so pass it with its leading, e.g. "text-xs leading-4".
 */
export default function StatusPill({ label, color, className, textClassName }: StatusPillProps) {
  return (
    <span className={cn("inline-flex h-6 max-sm:h-auto max-sm:min-h-5 px-2 max-sm:py-0.5 rounded-full items-center shrink-0", color, className)}>
      <span className={cn("text-midnight-navy text-sm font-medium leading-4 whitespace-nowrap", textClassName)}>{label}</span>
    </span>
  );
}
