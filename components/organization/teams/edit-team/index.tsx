"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import WizardFooter from "@/components/common/wizard-footer";
import DeleteTeamModal from "@/components/organization/teams/delete-team-modal";
import { editTeamPageSchema } from "@/components/organization/teams/edit-team/schema";
import FormPage, { FIELD_HINT, FIELD_LABEL } from "@/components/common/form-page";
import { TEAM_GENDER_OPTIONS, TEAM_LEVEL_OPTIONS, TEAM_SEASON_OPTIONS, withCurrent } from "@/components/organization/teams/team-options";
import { findTeam, useOrgTeams, type Department, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import { useSetup } from "@/context/setup";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { cn } from "@/utils/cn";
import { validateAndSetErrors } from "@/utils/validation";

// Figma's field hints are Small Body 14/20.
const HINT = cn(FIELD_HINT, "leading-5");

interface EditTeamFormProps {
  team: DepartmentTeam;
  sport: string;
  departments: Department[];
  // Opened from the Teams list: go back there instead of the team's page.
  fromTeams: boolean;
}

// The form, mounted once the team is loaded so it starts from the team's values.
function EditTeamForm({ team, sport, departments, fromTeams }: EditTeamFormProps) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const initial = {
    name: team.name,
    shortName: team.shortName ?? "",
    sport,
    gender: team.gender ?? "",
    level: team.level ?? "",
    season: team.season ?? "",
  };
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // Back, Cancel and Save return to where the page was opened from.
  const backHref = fromTeams ? routes.ui.teams : routes.ui.teamDetails(team.id);
  const backLabel = fromTeams ? "Back to Teams" : `Back to ${team.name}`;

  const update = (key: keyof typeof initial, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  // Sends only what changed (PATCH /fanhub/org/teams/:id takes name, shortName, sport, level, gender and season); a
  // cleared short name, gender or season is sent as null. apiCall toasts a refusal, e.g. 409 "A team with this name already exists in this sport".
  const save = async () => {
    if (!(await validateAndSetErrors(editTeamPageSchema, form, setErrors))) return;
    const changes = {
      ...(form.name.trim() !== initial.name && { name: form.name.trim() }),
      ...(form.shortName.trim() !== initial.shortName && { shortName: form.shortName.trim() || null }),
      ...(form.sport !== initial.sport && { sport: form.sport }),
      ...(form.level !== initial.level && { level: form.level }),
      ...(form.gender !== initial.gender && { gender: form.gender || null }),
      ...(form.season.trim() !== initial.season && { season: form.season.trim() || null }),
    };
    if (Object.keys(changes).length === 0) return router.push(backHref);
    setSaving(true);
    const result = await apiCall({
      endpoint: routes.api.orgTeam(team.id),
      method: "PATCH",
      data: changes,
      showSuccessToast: true,
      successMessage: "Team updated",
    });
    setSaving(false);
    if (result.success) router.push(backHref);
  };

  return (
    <FormPage
      back={{ href: backHref, label: backLabel }}
      title="Edit team"
      description={[team.name, savedSchool?.teamName || savedSchool?.name].filter(Boolean).join(" · ")}
      info={{
        title: "What happens next?",
        body: "Changes to name and level update the Schedule, game cards and the Fan Hub team page. All teams use the school logo.",
      }}
      footer={
        <WizardFooter
          onBack={() => router.push(backHref)}
          backLabel="Cancel"
          // Figma's Cancel: 24px either side of the label (101px).
          backClassName="px-6"
          destructiveLabel="Delete Team"
          onDestructive={() => setDeleting(true)}
          destructiveDisabled={saving}
          primaryLabel={saving ? "Saving…" : "Save Changes"}
          onPrimary={() => void save()}
          primaryDisabled={saving}
        />
      }
    >
      <SectionCard title="Team details" relaxed>
        <Input
          label="Team name"
          name="teamName"
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          error={errors.name}
          labelClassName={FIELD_LABEL}
        />
        <Input
          label="Short name"
          name="shortName"
          value={form.shortName}
          onChange={(e) => update("shortName", e.target.value)}
          placeholder="TLAM"
          error={errors.shortName}
          hint="Shown on scoreboards and game cards"
          hintClassName={HINT}
          labelClassName={FIELD_LABEL}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Select
            label="Sport"
            name="sport"
            required
            value={form.sport}
            onChange={(e) => update("sport", e.target.value)}
            options={departments.map((d) => ({ label: d.name, value: d.name }))}
            error={errors.sport}
            labelClassName={FIELD_LABEL}
          />
          <Select
            label="Gender"
            name="gender"
            value={form.gender}
            onChange={(e) => update("gender", e.target.value)}
            options={withCurrent(TEAM_GENDER_OPTIONS, initial.gender)}
            placeholder="Select gender"
            error={errors.gender}
            labelClassName={FIELD_LABEL}
          />
          <Select
            label="Level"
            name="level"
            required
            value={form.level}
            onChange={(e) => update("level", e.target.value)}
            options={withCurrent(TEAM_LEVEL_OPTIONS, initial.level)}
            placeholder="Select level"
            error={errors.level}
            labelClassName={FIELD_LABEL}
          />
          <Select
            label="Season"
            name="season"
            required
            value={form.season}
            onChange={(e) => update("season", e.target.value)}
            options={withCurrent(TEAM_SEASON_OPTIONS, initial.season)}
            placeholder="Select season"
            error={errors.season}
            labelClassName={FIELD_LABEL}
          />
        </div>
      </SectionCard>
      <DeleteTeamModal
        team={deleting ? team : null}
        onClose={() => setDeleting(false)}
        onDeleted={() => router.push(routes.ui.teams)}
      />
    </FormPage>
  );
}

// Edit team (Figma 3.7) as a full page.
export default function EditTeamPage({ teamId, fromTeams = false }: { teamId: string; fromTeams?: boolean }) {
  const { departments, loading } = useOrgTeams();
  const found = findTeam(departments, teamId);
  if (!found) {
    return (
      <p className="py-16 text-center text-sm text-white/60">{loading ? "Loading team…" : "This team could not be found."}</p>
    );
  }
  return <EditTeamForm team={found.team} sport={found.department.name} departments={departments} fromTeams={fromTeams} />;
}
