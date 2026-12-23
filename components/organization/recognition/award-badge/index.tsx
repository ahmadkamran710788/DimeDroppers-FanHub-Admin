import { cn } from "@/utils/cn";

// Figma "Award badge" (1291:9687), the same as in the mobile app: a white tag, Fredoka Bold 14 in upper case.
export default function AwardBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "self-start shrink-0 bg-white px-2.5 py-1 rounded-[6px] font-badge font-bold text-sm leading-normal uppercase text-midnight-navy whitespace-nowrap",
        className
      )}
    >
      {label}
    </span>
  );
}
