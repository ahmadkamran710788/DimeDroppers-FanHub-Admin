"use client";

import SectionCard from "@/components/common/section-card";
import Textarea from "@/components/common/textarea";
import Toggle from "@/components/common/toggle";
import CardNote from "@/components/organization/fundraising/create-campaign/card-note";
import {
  NEW_CHALLENGE,
  NEW_PLEDGE,
  type UpdateField,
  type WizardForm,
} from "@/components/organization/fundraising/create-campaign/data";
import PickChips from "@/components/organization/fundraising/create-campaign/pick-chips";
import PledgeBox from "@/components/organization/fundraising/create-campaign/pledge-box";
import { ARCADE_GAMES, CHALLENGE_MAX, PLEDGE_STATS } from "@/components/organization/fundraising/create-campaign/schema";

interface StepAddOnsProps {
  form: WizardForm;
  errors: Record<string, string>;
  update: UpdateField<WizardForm>;
}

// Figma 15.4d "Campaign add-ons": Dollar match, Stat pledge and Arcade pledge, each switched on in its card's title row.
// A switched-on pledge shows its stats or games as chips and a box for each one picked.
export default function StepAddOns({ form, errors, update }: StepAddOnsProps) {
  const switchFor = (key: "dollarMatch" | "statOn" | "arcadeOn", title: string) => (
    <Toggle checked={form[key]} onChange={(v) => update(key, v)} ariaLabel={title} />
  );

  return (
    <>
      <SectionCard title="Dollar match" relaxed action={switchFor("dollarMatch", "Dollar match")}>
        <CardNote>Supporters match donations dollar for dollar, up to the limit they set.</CardNote>
      </SectionCard>

      <SectionCard title="Stat pledge" relaxed action={switchFor("statOn", "Stat pledge")}>
        <CardNote>Supporters pledge an amount for every stat in games, e.g. $5 per assist.</CardNote>
        {form.statOn && (
          <>
            <PickChips
              label="Choose stats for pledging"
              options={PLEDGE_STATS}
              value={form.stats}
              onChange={(v) => update("stats", v)}
              error={errors.stats}
            />
            {form.stats.map((stat, i) => (
              <PledgeBox
                key={stat}
                title={stat}
                name={`statPledges[${i}]`}
                errors={errors}
                pledge={form.statPledges[stat] ?? NEW_PLEDGE}
                onChange={(p) => update("statPledges", { ...form.statPledges, [stat]: p })}
              />
            ))}
          </>
        )}
      </SectionCard>

      <SectionCard title="Arcade pledge" relaxed action={switchFor("arcadeOn", "Arcade pledge")}>
        <CardNote>Choose the games, describe each challenge and set how fans can pledge.</CardNote>
        {form.arcadeOn && (
          <>
            <PickChips
              label="Choose games"
              options={ARCADE_GAMES}
              value={form.games}
              onChange={(v) => update("games", v)}
              error={errors.games}
            />
            {form.games.map((game, i) => {
              const challenge = form.challenges[game] ?? NEW_CHALLENGE;
              const name = `challenges[${i}]`;
              return (
                <PledgeBox
                  key={game}
                  title={game}
                  name={name}
                  errors={errors}
                  pledge={challenge}
                  onChange={(p) => update("challenges", { ...form.challenges, [game]: { ...challenge, ...p } })}
                >
                  <Textarea
                    label="Describe the challenge"
                    required
                    name={`${name}.description`}
                    value={challenge.description}
                    onChange={(e) => update("challenges", { ...form.challenges, [game]: { ...challenge, description: e.target.value } })}
                    placeholder="e.g. Players shoot two free throws per round. Every round with both made unlocks the pledge."
                    maxLength={CHALLENGE_MAX}
                    counterInLabel
                    plainCounter
                    // Figma: the label in "Small Body" 14/20, the field 80px tall.
                    labelClassName="text-sm leading-5 font-normal"
                    fieldClassName="h-20"
                    error={errors[`${name}.description`]}
                  />
                </PledgeBox>
              );
            })}
            {/* Figma "Counter challenges": a box like a game's, the title row with its switch and a muted line. */}
            <div className="flex flex-col gap-1 p-4 rounded-[8px] bg-[#ffffff0a] border border-[#ffffff1f]">
              <div className="flex items-center gap-6">
                <p className="flex-1 min-w-0 text-base font-semibold leading-6 text-white">Allow Counter Pledges</p>
                <Toggle checked={form.counterPledges} onChange={(v) => update("counterPledges", v)} ariaLabel="Allow counter pledges" />
              </div>
              <p className="max-w-[566px] text-sm leading-5 text-white/70">
                After a pledge is unlocked, the fan can challenge the team back with their own goal and amount.
              </p>
            </div>
          </>
        )}
      </SectionCard>
    </>
  );
}
