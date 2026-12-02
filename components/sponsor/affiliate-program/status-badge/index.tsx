import { cn } from "@/utils/cn";
import { TONES, type Tone } from "@/components/sponsor/affiliate-program/styles";

interface StatusBadgeProps {
  label: string;
  tone: Tone;
  className?: string;
}

// A status as a small rounded badge (an offer's "Live", a receipt's "Waiting for the store", an invoice's "Paid").
export default function StatusBadge({ label, tone, className }: StatusBadgeProps) {
  return (
    <span className={cn("text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap", TONES[tone], className)}>
      {label}
    </span>
  );
}
