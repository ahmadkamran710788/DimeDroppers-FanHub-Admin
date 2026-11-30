import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export interface Choice {
  href: string;
  icon: ReactNode;
  // The icon's circle and the call to action's colour.
  circle: string;
  ctaColor: string;
  title: string;
  description: string;
  cta: string;
}

// A whole clickable card that opens the next sign-up screen (the account type, the organization type).
export default function ChoiceCard({ choice, compact = false }: { choice: Choice; compact?: boolean }) {
  return (
    <Link
      href={choice.href}
      className={cn(
        "flex flex-col items-start gap-[14px] rounded-[12px] border border-[#262b35] bg-[#0f131b] text-left text-white transition-colors hover:border-[#6b8afd] hover:bg-[#121827] focus-visible:outline-none focus-visible:border-[#6b8afd]",
        compact ? "p-5" : "p-6"
      )}
    >
      <span className={cn("size-[52px] rounded-full flex items-center justify-center", choice.circle)}>{choice.icon}</span>
      <span className="font-display font-black text-[28px] leading-none">{choice.title}</span>
      <span className="text-[#a1a1aa] leading-[1.5]">{choice.description}</span>
      <span className={cn("mt-auto font-semibold", choice.ctaColor)}>{choice.cta}</span>
    </Link>
  );
}
