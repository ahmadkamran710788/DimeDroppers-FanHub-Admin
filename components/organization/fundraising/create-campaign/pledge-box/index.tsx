"use client";

import type { ReactNode } from "react";
import { FIELD_LABEL } from "@/components/common/form-page";
import Input from "@/components/common/input";
import OptionCards from "@/components/common/option-cards";
import { moneyDisplay, typedAmount, type Pledge } from "@/components/organization/fundraising/create-campaign/data";
import type { PledgeKind } from "@/components/organization/fundraising/create-campaign/schema";

interface PledgeBoxProps {
  // The stat or game, e.g. "2-Point Makes".
  title: string;
  pledge: Pledge;
  onChange: (pledge: Pledge) => void;
  // Field ids and error keys start with this, e.g. "statPledges[0]".
  name: string;
  errors: Record<string, string>;
  // Above the pledge choice, e.g. an arcade game's "Describe the challenge".
  children?: ReactNode;
}

const KINDS: { value: PledgeKind; label: string; description: string }[] = [
  { value: "OPEN", label: "Open", description: "Fans choose any amount." },
  { value: "LIMITS", label: "Set Limits", description: "You set the minimum and maximum." },
];

// Figma 15.4d "Challenge": a 4% white box (12% white border, 16px padding, 16px gaps) with the stat or game's name, then
// "Pledge per successful round" as Open / Set Limits, and with limits the minimum and maximum side by side.
export default function PledgeBox({ title, pledge, onChange, name, errors, children }: PledgeBoxProps) {
  const amount = (key: "min" | "max") => ({
    value: moneyDisplay(pledge[key]),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = typedAmount(e.target.value);
      if (v !== null) onChange({ ...pledge, [key]: v });
    },
    inputMode: "decimal" as const,
    placeholder: "$0.00",
    labelClassName: FIELD_LABEL,
    error: errors[`${name}.${key}`],
  });

  return (
    <div className="flex flex-col gap-4 p-4 rounded-[8px] bg-[#ffffff0a] border border-[#ffffff1f]">
      <p className="text-base font-semibold leading-6 text-white">{title}</p>
      {children}
      <div className="flex flex-col gap-2">
        <span className="text-sm leading-5 text-white">Pledge per successful round</span>
        <OptionCards
          options={KINDS}
          value={pledge.kind}
          onChange={(kind) => onChange({ ...pledge, kind })}
          ariaLabel={`${title}: pledge per successful round`}
        />
      </div>
      {pledge.kind === "LIMITS" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Minimum pledge" required name={`${name}.min`} {...amount("min")} />
          {/* Figma writes "(optional)" in the label's own white. */}
          <Input label="Maximum pledge (optional)" name={`${name}.max`} {...amount("max")} />
        </div>
      )}
    </div>
  );
}
