"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import FileUpload from "@/components/common/file-upload";
import Input from "@/components/common/input";
import PhoneInput from "@/components/common/phone-input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import WizardFooter from "@/components/common/wizard-footer";
import { addPlayerPageSchema } from "@/components/organization/teams/team-details/add-player/schema";
import FormPage, { FIELD_HINT, FIELD_LABEL } from "@/components/common/form-page";
import { findTeam, useOrgTeams, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import { useSetup } from "@/context/setup";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";

// Positions by sport; a sport not listed gets a free-text position.
const POSITIONS: [RegExp, string[]][] = [
  [/basket/i, ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"]],
  [/volley/i, ["Setter", "Outside Hitter", "Opposite Hitter", "Middle Blocker", "Libero", "Defensive Specialist"]],
  [/soccer/i, ["Goalkeeper", "Defender", "Midfielder", "Forward"]],
  [
    /football/i,
    ["Quarterback", "Running Back", "Wide Receiver", "Tight End", "Offensive Line", "Defensive Line", "Linebacker", "Cornerback", "Safety", "Kicker", "Punter"],
  ],
  [/baseball|softball/i, ["Pitcher", "Catcher", "First Base", "Second Base", "Third Base", "Shortstop", "Left Field", "Center Field", "Right Field"]],
];
const positionsFor = (sport: string) => POSITIONS.find(([re]) => re.test(sport))?.[1] ?? null;

const GRADE_OPTIONS = ["6th", "7th", "8th", "9th", "10th", "11th", "12th"].map((g) => ({ label: `${g} Grade`, value: `${g} Grade` }));

const INITIAL = {
  firstName: "",
  lastName: "",
  number: "",
  position: "",
  parentName: "",
  parentEmail: "",
  parentPhone: "",
};
type Form = typeof INITIAL;

const splitName = (name: string) => {
  const [firstName, ...rest] = name.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
};

// The id of a created row: the API wraps it in an array (data[0]), some docs show a bare object.
const idOf = (body: unknown) => (Array.isArray(body) ? body[0] : (body as { id?: string } | undefined))?.id;

function AddPlayerForm({ team, sport }: { team: DepartmentTeam; sport: string }) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const [form, setForm] = useState<Form>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const detailsHref = routes.ui.teamDetails(team.id, "players");
  const positions = positionsFor(sport);

  const update = (key: keyof Form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  // Adds the player (name and jersey number), then its position, then the parent and their invitation. apiCall
  // toasts each refusal (e.g. the jersey number is taken). Once the player is in, a later step that fails still
  // lands on the team, where the position or parent can be added again.
  // Figma 3.8: "Save" keeps the parent's email for a later invite, "Save & Invite Parent" invites them now, and
  // "Save & Add Another Player" invites them and clears the form for the next player.
  const save = async (inviteParent: boolean, another = false) => {
    if (!(await validateAndSetErrors(addPlayerPageSchema, form, setErrors))) return;
    setSaving(true);
    const added = await apiCall<{ data: unknown }>({
      endpoint: routes.api.rosterSchoolTeamPlayers(team.id),
      method: "POST",
      data: { firstName: form.firstName.trim(), lastName: form.lastName.trim(), number: form.number.trim() },
    });
    const playerId = added.success ? idOf(added.data?.data) : undefined;
    if (!playerId) return setSaving(false);

    const position = form.position.trim();
    if (position) {
      await apiCall({ endpoint: routes.api.rosterSchoolPlayer(team.id, playerId), method: "PATCH", data: { position } });
    }

    const parentName = form.parentName.trim();
    if (parentName) {
      const { firstName, lastName } = splitName(parentName);
      const parent = await apiCall<{ data: unknown }>({
        endpoint: routes.api.rosterSchoolPlayerParents(team.id, playerId),
        method: "POST",
        data: { firstName, ...(lastName && { lastName }), ...(form.parentPhone && { phone: form.parentPhone }) },
      });
      const parentId = parent.success ? idOf(parent.data?.data) : undefined;
      const email = form.parentEmail.trim();
      if (parentId && inviteParent) {
        await apiCall({
          endpoint: routes.api.rosterSchoolParentInvite(team.id, playerId, parentId),
          method: "POST",
          data: { email },
          showSuccessToast: true,
          successMessage: `Invitation sent to ${email}`,
        });
      } else if (parentId) {
        // Not invited now: keep the email on the parent for a later invite.
        await apiCall({ endpoint: routes.api.rosterSchoolParent(team.id, playerId, parentId), method: "PATCH", data: { email } });
      }
    }
    setSaving(false);
    if (!another) return router.push(detailsHref);
    setForm(INITIAL);
    setErrors({});
    window.scrollTo({ top: 0 });
  };

  return (
    <FormPage
      back={{ href: detailsHref, label: `Back to ${team.name}` }}
      title="Add player"
      description={[team.name, savedSchool?.teamName || savedSchool?.name].filter(Boolean).join(" · ")}
      info={{
        title: "Privacy",
        body: "Player contact details are visible only to admins and this team’s coaches. Invites go to the parent, not the player.",
      }}
      actions={
        <Button
          variant="glass"
          label="Save & Add Another Player"
          onClick={() => void save(true, true)}
          disabled={saving}
          className="px-6 shrink-0 self-start sm:self-auto"
        />
      }
      footer={
        <WizardFooter
          onBack={() => router.push(detailsHref)}
          backLabel="Cancel"
          // Figma's Cancel: 24px either side of the label (101px).
          backClassName="px-6"
          secondaryLabel="Save"
          secondaryVariant="glass"
          onSecondary={() => void save(false)}
          secondaryDisabled={saving}
          primaryLabel={saving ? "Saving…" : "Save & Invite Parent"}
          onPrimary={() => void save(true)}
          primaryDisabled={saving}
        />
      }
    >
      <SectionCard title="Player">
        {/* Player photos aren't saved by the API yet. */}
        <FileUpload
          helperText="Shown on player cards and the Recognition wall"
          prompt="Drag & Drop a player photo here."
          accept=".png,.jpg,.jpeg"
          onFile={() => {}}
          disabled
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input
            label="First name"
            name="firstName"
            required
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            placeholder="Jaylen"
            error={errors.firstName}
            labelClassName={FIELD_LABEL}
          />
          <Input
            label="Last name"
            name="lastName"
            required
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            placeholder="Brooks"
            error={errors.lastName}
            labelClassName={FIELD_LABEL}
          />
          <Input
            label="Jersey #"
            name="number"
            required
            value={form.number}
            onChange={(e) => update("number", e.target.value)}
            placeholder="2"
            inputMode="numeric"
            error={errors.number}
            hint="Must be unique on this team"
            hintClassName={FIELD_HINT}
            labelClassName={FIELD_LABEL}
          />
          {positions ? (
            <Select
              label="Position"
              name="position"
              value={form.position}
              onChange={(e) => update("position", e.target.value)}
              options={positions.map((p) => ({ label: p, value: p }))}
              placeholder="Select position"
              error={errors.position}
              labelClassName={FIELD_LABEL}
            />
          ) : (
            <Input
              label="Position"
              name="position"
              value={form.position}
              onChange={(e) => update("position", e.target.value)}
              placeholder="Position"
              error={errors.position}
              labelClassName={FIELD_LABEL}
            />
          )}
          {/* Grade and class year aren't saved by the API yet. */}
          <Select
            label="Grade"
            name="grade"
            required
            value=""
            onChange={() => {}}
            options={GRADE_OPTIONS}
            placeholder="Select grade"
            disabled
            labelClassName={FIELD_LABEL}
          />
          <Select
            label="Class of"
            name="classOf"
            value=""
            onChange={() => {}}
            options={[]}
            placeholder="Select year"
            disabled
            labelClassName={FIELD_LABEL}
          />
        </div>
      </SectionCard>

      <SectionCard title="Parent / guardian">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input
            label="Full name"
            name="parentName"
            required
            value={form.parentName}
            onChange={(e) => update("parentName", e.target.value)}
            placeholder="Sarah Brooks"
            error={errors.parentName}
            labelClassName={FIELD_LABEL}
          />
          {/* The parent's relationship isn't saved by the API yet. */}
          <Select
            label="Relationship"
            name="relationship"
            value=""
            onChange={() => {}}
            options={[]}
            placeholder="Select relationship"
            disabled
            labelClassName={FIELD_LABEL}
          />
          <Input
            label="Email"
            name="parentEmail"
            type="email"
            required
            value={form.parentEmail}
            onChange={(e) => update("parentEmail", e.target.value)}
            placeholder="sarah.brooks@gmail.com"
            error={errors.parentEmail}
            labelClassName={FIELD_LABEL}
          />
          <PhoneInput
            label={
              <>
                Phone<span className="text-[#a8a8b2]"> (optional)</span>
              </>
            }
            name="parentPhone"
            value={form.parentPhone}
            onValueChange={(v) => update("parentPhone", v)}
            error={errors.parentPhone}
            labelClassName="leading-6"
          />
        </div>
      </SectionCard>
    </FormPage>
  );
}

// Add player (Figma 3.8) as a full page.
export default function AddPlayerPage({ teamId }: { teamId: string }) {
  const { departments, loading } = useOrgTeams();
  const found = findTeam(departments, teamId);
  if (!found) {
    return (
      <p className="py-16 text-center text-sm text-white/60">{loading ? "Loading team…" : "This team could not be found."}</p>
    );
  }
  return <AddPlayerForm team={found.team} sport={found.department.name} />;
}
