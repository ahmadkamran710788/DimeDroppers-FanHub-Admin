import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export interface Choice {
  // A card either navigates (href) or runs an action (onClick). Exactly one is set.
  href?: string;
  onClick?: () => void;
  icon: ReactNode;
  // The icon's circle and the call to action's colour.
  circle: string;
  ctaColor: string;
  title: string;
  description: string;
  cta: string;
}

const CARD =
  "flex flex-col items-start gap-[14px] rounded-[12px] border border-[#262b35] bg-[#0f131b] text-left text-white transition-colors hover:border-[#6b8afd] hover:bg-[#121827] focus-visible:outline-none focus-visible:border-[#6b8afd]";

// A whole clickable card. With `href` it opens the next screen (account type, organization type); with
// `onClick` it advances an in-page wizard (the claim flow's Organization / District choice) instead.
export default function ChoiceCard({ choice, compact = false }: { choice: Choice; compact?: boolean }) {
  const inner = (
    <>
      <span className={cn("size-[52px] rounded-full flex items-center justify-center", choice.circle)}>
        {choice.icon}
      </span>
      <span className="font-display font-black text-[28px] leading-none">{choice.title}</span>
      <span className="text-[#a1a1aa] leading-[1.5]">{choice.description}</span>
      <span className={cn("mt-auto font-semibold", choice.ctaColor)}>{choice.cta}</span>
    </>
  );

  const className = cn(CARD, compact ? "p-5" : "p-6");

  if (choice.href) {
    return (
      <Link href={choice.href} className={className}>
        {inner}
      </Link>
    );
  }

  // Clickable card, not an action button — a native <button> is the accepted exception for a whole card.
  return (
    <button type="button" onClick={choice.onClick} className={cn(className, "w-full")}>
      {inner}
    </button>
  );
}
