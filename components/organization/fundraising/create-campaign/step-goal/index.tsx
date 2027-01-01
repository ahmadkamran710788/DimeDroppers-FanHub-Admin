"use client";

import DateField from "@/components/common/date-field";
import { FIELD_LABEL } from "@/components/common/form-page";
import Input from "@/components/common/input";
import OptionCards from "@/components/common/option-cards";
import SectionCard from "@/components/common/section-card";
import {
  moneyDisplay,
  typedAmount,
  type UpdateField,
  type WizardForm,
} from "@/components/organization/fundraising/create-campaign/data";
import type { FundraiserMode } from "@/components/organization/fundraising/create-campaign/schema";
import { formatMoney, plural } from "@/utils/helper";

interface StepGoalProps {
  form: WizardForm;
  errors: Record<string, string>;
  update: UpdateField<WizardForm>;
  // Players on the picked team's roster; undefined when unknown (a tournament team).
  rosterSize?: number;
}

const MODES: { value: FundraiserMode; label: string; description: string }[] = [
  { value: "TEAM", label: "Team Only", description: "One team goal and one progress bar." },
  { value: "PLAYERS", label: "Team + Player Goals", description: "Each player gets a goal, plus a leaderboard." },
];

// "10 players on the roster × $500 = $5,000" under Goal per player (Figma 15.4b).
function rosterLine(rosterSize: number | undefined, playerGoal: string) {
  if (rosterSize === undefined) return undefined;
  if (rosterSize === 0) return "No players on this team's roster yet.";
  const each = Number(playerGoal) || 0;
  return `${plural(rosterSize, "player")} on the roster × ${formatMoney(each)} = ${formatMoney(rosterSize * each)}`;
}

// Figma 15.4b "Set your goal": the goal and the dates, then Team Only or Team + Player Goals (with each player's goal).
export default function StepGoal({ form, errors, update, rosterSize }: StepGoalProps) {
  const amountField = (key: "goal" | "playerGoal") => ({
    value: moneyDisplay(form[key]),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = typedAmount(e.target.value);
      if (v !== null) update(key, v);
    },
    inputMode: "decimal" as const,
    placeholder: "$0.00",
    labelClassName: FIELD_LABEL,
  });

  return (
    <>
      <SectionCard title="Goal" relaxed>
        <Input label="Goal amount" required name="goal" error={errors.goal} {...amountField("goal")} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <DateField
            label="Start date"
            required
            name="startDate"
            value={form.startDate}
            onChange={(v) => update("startDate", v)}
            placeholder="Select date"
            iconSize={24}
            error={errors.startDate}
          />
          <DateField
            label="End date"
            required
            name="endDate"
            value={form.endDate}
            min={form.startDate || undefined}
            onChange={(v) => update("endDate", v)}
            placeholder="Select date"
            iconSize={24}
            error={errors.endDate}
          />
        </div>
      </SectionCard>
      <SectionCard title="Fundraiser mode" relaxed>
        <OptionCards options={MODES} value={form.mode} onChange={(v) => update("mode", v)} ariaLabel="Fundraiser mode" />
        {form.mode === "PLAYERS" && (
          <Input
            label="Goal per player"
            required
            name="playerGoal"
            error={errors.playerGoal}
            hint={rosterLine(rosterSize, form.playerGoal)}
            hintClassName="leading-5 text-[#ffffff99]"
            {...amountField("playerGoal")}
          />
        )}
      </SectionCard>
    </>
  );
}
