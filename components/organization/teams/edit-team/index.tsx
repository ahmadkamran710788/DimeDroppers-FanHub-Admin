"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FileUpload from "@/components/common/file-upload";
import Input from "@/components/common/input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import Toggle from "@/components/common/toggle";
import WizardFooter from "@/components/common/wizard-footer";
import { editTeamPageSchema } from "@/components/organization/teams/edit-team/schema";
import TeamFormPage, { FIELD_HINT, FIELD_LABEL } from "@/components/organization/teams/team-form-page";
import { TEAM_GENDER_OPTIONS, TEAM_LEVEL_OPTIONS, withCurrent } from "@/components/organization/teams/team-options";
import { findTeam, useOrgTeams, type Department, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import { useSetup } from "@/context/setup";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";

interface EditTeamFormProps {
  team: DepartmentTeam;
  sport: string;
  departments: Department[];
}

// The form, mounted once the team is loaded so it starts from the team's values.
function EditTeamForm({ team, sport, departments }: EditTeamFormProps) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const initial = { name: team.name, sport, gender: team.gender ?? "", level: team.level ?? "" };
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const detailsHref = routes.ui.teamDetails(team.id);
  const season = savedSchool?.season ?? "";

  const update = (key: keyof typeof initial, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  // Sends only what changed (PATCH /fanhub/org/teams/:id takes name, sport, level and gender); a cleared gender
  // is sent as null. apiCall toasts a refusal, e.g. 409 "A team with this name already exists in this sport".
  const save = async () => {
    if (!(await validateAndSetErrors(editTeamPageSchema, form, setErrors))) return;
    const changes = {
      ...(form.name.trim() !== initial.name && { name: form.name.trim() }),
      ...(form.sport !== initial.sport && { sport: form.sport }),
      ...(form.level !== initial.level && { level: form.level }),
      ...(form.gender !== initial.gender && { gender: form.gender || null }),
    };
    if (Object.keys(changes).length === 0) return router.push(detailsHref);
    setSaving(true);
    const result = await apiCall({
      endpoint: routes.api.orgTeam(team.id),
      method: "PATCH",
      data: changes,
      showSuccessToast: true,
      successMessage: "Team updated",
    });
    setSaving(false);
    if (result.success) router.push(detailsHref);
  };

  return (
    <TeamFormPage
      back={{ href: routes.ui.teams, label: "Back to Teams" }}
      title="Edit team"
      description={[team.name, savedSchool?.teamName || savedSchool?.name].filter(Boolean).join(" · ")}
      info={{
        title: "What happens next?",
        body: "Changes to name, level and logo update the Schedule, game cards and the Fan Hub team page.",
      }}
      footer={
        <WizardFooter
          onBack={() => router.push(detailsHref)}
          backLabel="Cancel"
          // No delete endpoint for teams yet.
          destructiveLabel="Delete team"
          onDestructive={() => {}}
          destructiveDisabled
          primaryLabel={saving ? "Saving…" : "Save changes"}
          onPrimary={() => void save()}
          primaryDisabled={saving}
          primaryClassName="w-[177px]"
        />
      }
    >
      <SectionCard title="Team details">
        <Input
          label="Team name"
          name="teamName"
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          error={errors.name}
          labelClassName={FIELD_LABEL}
        />
        {/* Not saved by the API yet. */}
        <Input
          label="Short name"
          name="shortName"
          value=""
          onChange={() => {}}
          placeholder="TLAM"
          disabled
          hint="Shown on scoreboards and game cards"
          hintClassName={FIELD_HINT}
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
          {/* Teams have no season of their own yet: the school's, not changeable. */}
          <Select
            label="Season"
            name="season"
            required
            value={season}
            onChange={() => {}}
            options={season ? [{ label: season, value: season }] : []}
            placeholder="Select season"
            disabled
            labelClassName={FIELD_LABEL}
          />
        </div>
      </SectionCard>

      {/* Not saved by the API yet: a team's logo and colours. */}
      <SectionCard title="Branding">
        <FileUpload
          helperText="PNG or JPG · up to 25 MB · square works best"
          prompt="Drag & Drop the team logo here."
          accept=".png,.jpg,.jpeg"
          onFile={() => {}}
          disabled
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input
            label="Primary color"
            name="primaryColor"
            value=""
            onChange={() => {}}
            placeholder={savedSchool?.colors?.primaryColor || "#0B1C2D"}
            disabled
            labelClassName={FIELD_LABEL}
          />
          <Input
            label="Secondary color"
            name="secondaryColor"
            value=""
            onChange={() => {}}
            placeholder={savedSchool?.colors?.secondaryColor || "#F4C430"}
            disabled
            labelClassName={FIELD_LABEL}
          />
        </div>
      </SectionCard>

      {/* Not saved by the API yet. */}
      <SectionCard title="Home venue">
        <Input
          label="Facility name"
          name="facilityName"
          value=""
          onChange={() => {}}
          placeholder="Johnson Gymnasium"
          disabled
          labelClassName={FIELD_LABEL}
        />
        <Input
          label="Address"
          name="venueAddress"
          value=""
          onChange={() => {}}
          placeholder="756 Rose Blvd, Jacksonville, FL 67890"
          disabled
          labelClassName={FIELD_LABEL}
        />
      </SectionCard>

      {/* Not saved by the API yet; every team shows in the app today. */}
      <SectionCard title="Visibility">
        <Toggle label="Show this team in the Fan Hub app" labelPosition="right" checked onChange={() => {}} disabled />
        <Toggle label="Allow coaches to invite staff and players" labelPosition="right" checked onChange={() => {}} disabled />
      </SectionCard>
    </TeamFormPage>
  );
}

// Edit team (Figma 3.7) as a full page.
export default function EditTeamPage({ teamId }: { teamId: string }) {
  const { departments, loading } = useOrgTeams();
  const found = findTeam(departments, teamId);
  if (!found) {
    return (
      <p className="py-16 text-center text-sm text-white/60">{loading ? "Loading team…" : "This team could not be found."}</p>
    );
  }
  return <EditTeamForm team={found.team} sport={found.department.name} departments={departments} />;
}
