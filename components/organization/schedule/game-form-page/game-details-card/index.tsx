"use client";

import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import { gameOptions, type GameForm } from "@/components/organization/schedule/game-form-page/form";
import OpponentPicker from "@/components/organization/schedule/game-form-page/opponent-picker";
import TeamMatch from "@/components/organization/schedule/game-form-page/team-match";
import type { TeamMatchState } from "@/components/organization/schedule/game-form-page/use-team-match";
import type { ScheduleOpponent } from "@/utils/types/schedule";

// Figma: white "input-base" fields with white labels on the dark card.
const LABEL = "text-white";

type TextField = "title" | "homeAway" | "status" | "gender" | "sports" | "season" | "level";

interface GameDetailsCardProps {
  form: GameForm;
  errors: Record<string, string>;
  onChange: (field: TextField, value: string) => void;
  // The Opponent field: typing keeps a free-text opponent, picking links an organisation on Fan Hub.
  onOpponentType: (text: string) => void;
  onOpponentPick: (school: ScheduleOpponent) => void;
  // The organiser's own school, left out of the opponent list.
  ownSchoolId?: string | null;
  // The teams a picked organisation links the game to (shown under the fields).
  match: TeamMatchState;
}

// "Game details": Title and Opponent, then Home / Away · Status, Gender · Sport and Season · Level in pairs, and the
// team match when the opponent is an organisation on Fan Hub.
export default function GameDetailsCard({
  form,
  errors,
  onChange,
  onOpponentType,
  onOpponentPick,
  ownSchoolId,
  match,
}: GameDetailsCardProps) {
  const options = gameOptions(form);
  const set = (field: TextField) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange(field, e.target.value);

  return (
    // Figma's "H2 - Subtitle": 28/36.
    <SectionCard title="Game details" relaxed>
      <div className="flex flex-col gap-6">
        <Input
          label="Title"
          required
          name="title"
          value={form.title}
          onChange={set("title")}
          placeholder="Twin Lakes vs Lincoln High"
          error={errors.title}
          labelClassName={LABEL}
        />
        <OpponentPicker
          value={form.opponent}
          picked={form.opponentSchool}
          excludeId={ownSchoolId}
          error={errors.opponent}
          labelClassName={LABEL}
          onType={onOpponentType}
          onPick={onOpponentPick}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Select
            label="Home / Away"
            name="homeAway"
            value={form.homeAway}
            onChange={set("homeAway")}
            options={options.homeAway}
            placeholder="Select…"
            labelClassName={LABEL}
          />
          <Select
            label="Status"
            name="status"
            value={form.status}
            onChange={set("status")}
            options={options.status}
            labelClassName={LABEL}
          />
          <Select
            label="Gender"
            name="gender"
            value={form.gender}
            onChange={set("gender")}
            options={options.gender}
            placeholder="Select…"
            labelClassName={LABEL}
          />
          <Select
            label="Sport"
            name="sports"
            value={form.sports}
            onChange={set("sports")}
            options={options.sports}
            placeholder="Select…"
            error={errors.sports}
            labelClassName={LABEL}
          />
          <Select
            label="Season"
            name="season"
            value={form.season}
            onChange={set("season")}
            options={options.season}
            placeholder="Select…"
            labelClassName={LABEL}
          />
          <Select
            label="Level"
            name="level"
            value={form.level}
            onChange={set("level")}
            options={options.level}
            placeholder="Select…"
            labelClassName={LABEL}
          />
        </div>
        <TeamMatch match={match} />
      </div>
    </SectionCard>
  );
}
