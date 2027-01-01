"use client";

import { FIELD_LABEL } from "@/components/common/form-page";
import Input from "@/components/common/input";
import OptionCards from "@/components/common/option-cards";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import EventSelect from "@/components/organization/event-select";
import type { UpdateField, WizardForm } from "@/components/organization/fundraising/create-campaign/data";
import { NAME_MAX, PURPOSE_OPTIONS } from "@/components/organization/fundraising/create-campaign/schema";

interface Option {
  label: string;
  value: string;
}

interface StepPurposeProps {
  form: WizardForm;
  errors: Record<string, string>;
  update: UpdateField<WizardForm>;
  isTournament: boolean;
  // A school's teams.
  teamOptions: Option[];
  // A tournament's event (shared with the other pages), its divisions and the picked division's teams.
  tournament: {
    event: { id: string; name: string } | null;
    onEventChange: (id: string, name: string) => void;
    divisionOptions: Option[];
    teamOptions: Option[];
    teamsLoading: boolean;
  };
}

const PURPOSES = PURPOSE_OPTIONS.map((p) => ({ value: p, label: p }));

// Figma 15.4a "Purpose": what the campaign raises money for (two cards a row), then its name and team.
export default function StepPurpose({ form, errors, update, isTournament, teamOptions, tournament }: StepPurposeProps) {
  return (
    <>
      <SectionCard title="Purpose" relaxed>
        <OptionCards
          options={PURPOSES}
          value={form.purpose}
          onChange={(v) => update("purpose", v)}
          ariaLabel="Purpose"
          error={errors.purpose}
        />
      </SectionCard>
      <SectionCard title="Campaign" relaxed>
        <Input
          label="Campaign name"
          required
          name="name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder={isTournament ? "e.g. Ballhawks: Game Day Fund" : "e.g. Boys Basketball: Travel"}
          maxLength={NAME_MAX}
          counterInLabel
          error={errors.name}
          labelClassName={FIELD_LABEL}
        />
        {isTournament ? (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-base font-medium leading-6 text-white">Event</span>
              <EventSelect
                value={tournament.event?.id ?? ""}
                onChange={tournament.onEventChange}
                allowAll={false}
                selectedName={tournament.event?.name}
              />
            </div>
            <Select
              label="Division"
              name="divisionId"
              value={form.divisionId}
              onChange={(e) => {
                update("divisionId", e.target.value);
                update("fanHubTeamId", "");
              }}
              options={tournament.divisionOptions}
              labelClassName={FIELD_LABEL}
            />
            <Select
              label="Team"
              required
              name="fanHubTeamId"
              value={form.fanHubTeamId}
              onChange={(e) => update("fanHubTeamId", e.target.value)}
              options={tournament.teamOptions}
              placeholder={
                tournament.teamsLoading ? "Loading teams…" : tournament.teamOptions.length ? "Select team" : "No teams in this event"
              }
              error={errors.fanHubTeamId}
              labelClassName={FIELD_LABEL}
            />
          </>
        ) : (
          <Select
            label="Team"
            required
            name="teamId"
            value={form.teamId}
            onChange={(e) => update("teamId", e.target.value)}
            options={teamOptions}
            placeholder="Select team"
            error={errors.teamId}
            labelClassName={FIELD_LABEL}
          />
        )}
      </SectionCard>
    </>
  );
}
