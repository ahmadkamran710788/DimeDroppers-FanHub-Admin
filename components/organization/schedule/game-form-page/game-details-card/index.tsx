"use client";

import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import { gameOptions, type GameForm } from "@/components/organization/schedule/game-form-page/form";

// Figma: white "input-base" fields with white labels on the dark card.
const LABEL = "text-white";

type TextField = "title" | "opponent" | "homeAway" | "status" | "gender" | "sports" | "season" | "level";

interface GameDetailsCardProps {
  form: GameForm;
  errors: Record<string, string>;
  onChange: (field: TextField, value: string) => void;
}

// "Game details": Title and Opponent, then Home / Away · Status, Gender · Sport and Season · Level in pairs.
export default function GameDetailsCard({ form, errors, onChange }: GameDetailsCardProps) {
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
        <Input
          label="Opponent"
          required
          name="opponent"
          value={form.opponent}
          onChange={set("opponent")}
          placeholder="Lincoln High"
          error={errors.opponent}
          labelClassName={LABEL}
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
      </div>
    </SectionCard>
  );
}
