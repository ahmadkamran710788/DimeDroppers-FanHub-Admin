"use client";

import Button from "@/components/common/button";
import SectionCard from "@/components/common/section-card";
import {
  datesText,
  moneyText,
  pledgeText,
  NEW_CHALLENGE,
  NEW_PLEDGE,
  type WizardForm,
} from "@/components/organization/fundraising/create-campaign/data";

interface StepReviewProps {
  form: WizardForm;
  // The picked team as fans see it, e.g. "Twin Lakes Boys Basketball Team".
  teamLabel: string;
  rosterSize?: number;
  // Opens a step (0 Purpose … 3 Add-ons) from its card's Edit.
  onEdit: (step: number) => void;
}

const onOff = (on: boolean) => (on ? "On" : "Off");

// Figma 15.4e row: the 14/20 muted label in a 200px column, the 16/24 value beside it (stacked on phones).
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex max-sm:flex-col gap-4 max-sm:gap-1 items-start">
      <p className="w-[200px] max-sm:w-auto shrink-0 text-sm leading-5 text-white/60">{label}</p>
      <p className="flex-1 min-w-0 text-base leading-6 text-white break-words">{value}</p>
    </div>
  );
}

// Figma 15.4e card: the title with a 40px Edit beside it, then the rows, 16px apart.
function ReviewCard({ title, onEdit, rows }: { title: string; onEdit: () => void; rows: [string, string][] }) {
  return (
    <SectionCard
      title={title}
      relaxed
      className="gap-4"
      action={<Button variant="glass" size="compact" label="Edit" onClick={onEdit} className="px-6" />}
    >
      {rows.map(([label, value]) => (
        <Row key={label} label={label} value={value} />
      ))}
    </SectionCard>
  );
}

// Figma 15.4e "Review & publish": every step's answers in its own card, each with an Edit that opens that step.
export default function StepReview({ form, teamLabel, rosterSize, onEdit }: StepReviewProps) {
  const players = form.mode === "PLAYERS";
  const stats = form.stats.map((s) => `${s}: ${pledgeText(form.statPledges[s] ?? NEW_PLEDGE)}`).join(" · ");
  const games = form.games.map((g) => `${g}: ${pledgeText(form.challenges[g] ?? NEW_CHALLENGE)}`).join(" · ");
  const photo =
    form.photoSource === "UPLOAD" ? form.photoName || "No photo chosen" : "Team profile photo";

  return (
    <>
      <ReviewCard
        title="Campaign"
        onEdit={() => onEdit(0)}
        rows={[
          ["Purpose", form.purpose || "—"],
          ["Campaign name", form.name.trim() || "—"],
          ["Team", teamLabel || "—"],
        ]}
      />
      <ReviewCard
        title="Goal"
        onEdit={() => onEdit(1)}
        rows={[
          ["Goal amount", moneyText(form.goal)],
          ["Dates", datesText(form.startDate, form.endDate)],
          ["Fundraiser mode", players ? "Team + Player Goals" : "Team Only"],
          ...(players
            ? ([
                ["Goal per player", `${moneyText(form.playerGoal)}${rosterSize ? ` · ${rosterSize} player${rosterSize === 1 ? "" : "s"}` : ""}`],
              ] as [string, string][])
            : []),
          ["Leaderboard", onOff(players)],
        ]}
      />
      <ReviewCard
        title="Story"
        onEdit={() => onEdit(2)}
        rows={[
          ["Your story", form.description.trim() || "—"],
          ["Team photo", photo],
        ]}
      />
      <ReviewCard
        title="Add-ons"
        onEdit={() => onEdit(3)}
        rows={[
          ["Dollar match", onOff(form.dollarMatch)],
          ["Stat pledge", form.statOn ? stats || "On" : "Off"],
          ["Arcade pledge", form.arcadeOn ? games || "On" : "Off"],
          ["Counter pledges", onOff(form.arcadeOn && form.counterPledges)],
        ]}
      />
    </>
  );
}
