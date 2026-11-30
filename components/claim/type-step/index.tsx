"use client";

import { Building2, Landmark } from "lucide-react";

import ChoiceCard, { type Choice } from "@/components/auth/sign-up-shared/choice-card";
import type { ClaimKind } from "../data";

interface TypeStepProps {
  // Called with the kind whose card was pressed; the wizard moves to that kind's search step.
  onSelect: (kind: ClaimKind) => void;
}

const ICON = { className: "size-6", strokeWidth: 1.7, "aria-hidden": true } as const;
const CTA = "Continue →";

const KINDS: (Omit<Choice, "onClick" | "href"> & { kind: ClaimKind })[] = [
  {
    kind: "organization",
    icon: <Building2 {...ICON} />,
    circle: "bg-[#2563eb]",
    ctaColor: "text-[#8ea2ff]",
    title: "Organization",
    description: "Schools, leagues, tournaments and club teams.",
    cta: CTA,
  },
  {
    kind: "district",
    icon: <Landmark {...ICON} />,
    circle: "bg-[#0f766e]",
    ctaColor: "text-[#8ea2ff]",
    title: "District",
    description: "School districts overseeing multiple organizations.",
    cta: CTA,
  },
];

// First step of the claim wizard — choose what you're claiming. Each kind then runs the same two-step
// flow (find it, then enter your email), but with its own search and its own claim submission.
export default function TypeStep({ onSelect }: TypeStepProps) {
  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-2">
        <h1 className="font-display font-black text-[40px] uppercase leading-none text-white">Claim your hub</h1>
        <p className="text-[#a1a1aa]">What would you like to claim?</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {KINDS.map(({ kind, ...choice }) => (
          <ChoiceCard key={kind} compact choice={{ ...choice, onClick: () => onSelect(kind) }} />
        ))}
      </div>
    </div>
  );
}
