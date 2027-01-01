"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import FileUpload from "@/components/common/file-upload";
import Input from "@/components/common/input";
import PhoneInput from "@/components/common/phone-input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import WizardFooter from "@/components/common/wizard-footer";
import { addPlayerPageSchema, editPlayerPageSchema } from "@/components/organization/teams/team-details/add-player/schema";
import {
  classOfOptions,
  GRADE_OPTIONS,
  MULTIPART,
  PLAYER_PHOTO_ACCEPT,
  playerBody,
  playerPhotoError,
  RELATIONSHIP_OPTIONS,
  removePlayerMessage,
  withSaved,
} from "@/components/organization/teams/team-details/roster-options";
import type { RosterPlayer } from "@/components/organization/teams/team-details/use-team-players";
import FormPage, { FIELD_HINT, FIELD_LABEL } from "@/components/common/form-page";
import { findTeam, useOrgTeams, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import { useSetup } from "@/context/setup";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { cn } from "@/utils/cn";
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

const INITIAL = {
  firstName: "",
  lastName: "",
  number: "",
  position: "",
  grade: "",
  classOf: "",
  // The player's own contact (Edit player only).
  email: "",
  phone: "",
  // The parent / guardian (Add player only).
  parentName: "",
  relationship: "",
  parentEmail: "",
  parentPhone: "",
};
type Form = typeof INITIAL;

// What Edit player can change, and the ones sent as numbers.
const EDIT_KEYS: (keyof Form)[] = ["firstName", "lastName", "number", "position", "grade", "classOf", "email", "phone"];
const NUMERIC: (keyof Form)[] = ["grade", "classOf"];

const formFor = (p: RosterPlayer): Form => ({
  ...INITIAL,
  firstName: p.firstName,
  lastName: p.lastName,
  number: p.number,
  position: p.position,
  grade: p.grade ? String(p.grade) : "",
  classOf: p.classOf ? String(p.classOf) : "",
  email: p.email,
  phone: p.phone,
});

const splitName = (name: string) => {
  const [firstName, ...rest] = name.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
};

// The id of a created row: the API wraps it in an array (data[0]), some docs show a bare object.
const idOf = (body: unknown) => (Array.isArray(body) ? body[0] : (body as { id?: string } | undefined))?.id;

const OPTIONAL = <span className="text-[#a8a8b2]"> (optional)</span>;

// Figma's field hints are Small Body 14/20.
const HINT = cn(FIELD_HINT, "leading-5");

interface PlayerFormProps {
  team: DepartmentTeam;
  sport: string;
  // Set to edit this player (Edit player) instead of adding one (Figma 3.8).
  player?: RosterPlayer;
}

// Add player (Figma 3.8), and Edit player in the same layout.
export function PlayerForm({ team, sport, player }: PlayerFormProps) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const [form, setForm] = useState<Form>(() => (player ? formFor(player) : INITIAL));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  // The picked player photo (sent as multipart), and a key that empties the dropzone for the next player.
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoKey, setPhotoKey] = useState(0);
  // Edit: the saved photo removed (the trash button on it).
  const [removePhoto, setRemovePhoto] = useState(false);
  const detailsHref = routes.ui.teamDetails(team.id, "players");
  const positions = positionsFor(sport);
  const saved = player ? formFor(player) : INITIAL;

  const update = (key: keyof Form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  // Adds the player (name, jersey number, position, grade, class of and photo in one call), then the parent and their
  // invitation. apiCall toasts each refusal (e.g. 409, the jersey number is taken). Once the player is in, a later
  // step that fails still lands on the team, where the parent can be added again.
  // Figma 3.8: "Save" keeps the parent's email for a later invite, "Save & Invite Parent" invites them now, and
  // "Save & Add Another Player" invites them and clears the form for the next player.
  const save = async (inviteParent: boolean, another = false) => {
    // A refused photo keeps its message (validation would clear it) until another one is picked or it's removed.
    if (errors.photo) return;
    if (!(await validateAndSetErrors(addPlayerPageSchema, form, setErrors))) return;
    setSaving(true);
    const position = form.position.trim();
    const added = await apiCall<{ data: unknown }>({
      endpoint: routes.api.rosterSchoolTeamPlayers(team.id),
      method: "POST",
      data: playerBody(
        {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          number: form.number.trim(),
          ...(position && { position }),
          grade: Number(form.grade),
          ...(form.classOf && { classOf: Number(form.classOf) }),
        },
        photo
      ),
      ...(photo && { headers: MULTIPART }),
    });
    const playerId = added.success ? idOf(added.data?.data) : undefined;
    if (!playerId) return setSaving(false);

    const parentName = form.parentName.trim();
    if (parentName) {
      const { firstName, lastName } = splitName(parentName);
      const parent = await apiCall<{ data: unknown }>({
        endpoint: routes.api.rosterSchoolPlayerParents(team.id, playerId),
        method: "POST",
        data: {
          firstName,
          ...(lastName && { lastName }),
          ...(form.parentPhone && { phone: form.parentPhone }),
          ...(form.relationship && { relationship: form.relationship }),
        },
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
    setPhoto(null);
    setPhotoKey((k) => k + 1);
    window.scrollTo({ top: 0 });
  };

  // Sends only what changed; a cleared optional field is sent as null. A new photo goes as multipart with the
  // changes; a removed one as removePhoto. apiCall toasts a refusal (e.g. 409, the jersey number is taken).
  const saveEdit = async (p: RosterPlayer) => {
    if (errors.photo) return;
    if (!(await validateAndSetErrors(editPlayerPageSchema, form, setErrors))) return;
    const changes: Record<string, string | number | boolean | null> = {};
    for (const key of EDIT_KEYS) {
      const value = form[key].trim();
      if (value === saved[key].trim()) continue;
      if (!value) changes[key] = key === "firstName" ? value : null;
      else changes[key] = NUMERIC.includes(key) ? Number(value) : value;
    }
    if (removePhoto && !photo) changes.removePhoto = true;
    if (Object.keys(changes).length === 0 && !photo) return router.push(detailsHref);
    setSaving(true);
    const result = await apiCall({
      endpoint: routes.api.rosterSchoolPlayer(team.id, p.id),
      method: "PATCH",
      data: playerBody(changes, photo),
      ...(photo && { headers: MULTIPART }),
    });
    setSaving(false);
    if (!result.success) return;
    toast.success(`${[form.firstName.trim(), form.lastName.trim()].filter(Boolean).join(" ")} updated`);
    router.push(detailsHref);
  };

  // Remove Player on the edit page, as on the Players tab.
  const remove = async (p: RosterPlayer) => {
    const result = await apiCall({
      endpoint: routes.api.rosterSchoolPlayer(team.id, p.id),
      method: "DELETE",
      showSuccessToast: true,
      successMessage: `${p.name} removed from the roster`,
    });
    if (result.success) router.push(detailsHref);
    return result.success;
  };

  return (
    <FormPage
      back={{ href: detailsHref, label: `Back to ${team.name}` }}
      title={player ? "Edit player" : "Add player"}
      description={[team.name, savedSchool?.teamName || savedSchool?.name].filter(Boolean).join(" · ")}
      info={{
        title: "Privacy",
        body: "Player contact details are visible only to admins and this team’s coaches. Invites go to the parent, not the player.",
      }}
      actions={
        player ? undefined : (
          <Button
            variant="glass"
            label="Save & Add Another Player"
            onClick={() => void save(true, true)}
            disabled={saving}
            className="px-6 shrink-0 self-start sm:self-auto"
          />
        )
      }
      footer={
        player ? (
          <WizardFooter
            onBack={() => router.push(detailsHref)}
            backLabel="Cancel"
            // Figma's Cancel: 24px either side of the label (101px).
            backClassName="px-6"
            destructiveLabel="Remove Player"
            onDestructive={() => setRemoving(true)}
            destructiveDisabled={saving}
            primaryLabel={saving ? "Saving…" : "Save Changes"}
            onPrimary={() => void saveEdit(player)}
            primaryDisabled={saving}
          />
        ) : (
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
        )
      }
    >
      <SectionCard title="Player" relaxed>
        <div className="flex flex-col gap-2">
          <FileUpload
            key={photoKey}
            helperText="Shown on player cards and the Recognition wall"
            prompt="Drag & Drop a player photo here."
            // Figma: the 14/20 helper line and a Choose File as wide as its label plus 24px each side (138px).
            relaxed
            chooseButtonClassName="w-auto px-6"
            accept={PLAYER_PHOTO_ACCEPT}
            existingUrl={player && !removePhoto ? (player.photoUrl ?? undefined) : undefined}
            onFile={(file) => {
              const problem = playerPhotoError(file);
              setPhoto(problem ? null : file);
              setErrors((prev) => ({ ...prev, photo: problem ?? "" }));
            }}
            onClear={() => {
              setPhoto(null);
              if (player) setRemovePhoto(true);
              setErrors((prev) => ({ ...prev, photo: "" }));
            }}
          />
          {errors.photo && <p className="text-xs text-red-500">{errors.photo}</p>}
        </div>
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
            required={!player}
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            placeholder="Brooks"
            error={errors.lastName}
            labelClassName={FIELD_LABEL}
          />
          <Input
            label="Jersey #"
            name="number"
            required={!player}
            value={form.number}
            onChange={(e) => update("number", e.target.value)}
            placeholder="2"
            inputMode="numeric"
            error={errors.number}
            hint="Must be unique on this team"
            hintClassName={HINT}
            labelClassName={FIELD_LABEL}
          />
          {positions ? (
            <Select
              label="Position"
              name="position"
              value={form.position}
              onChange={(e) => update("position", e.target.value)}
              options={withSaved(
                positions.map((p) => ({ label: p, value: p })),
                saved.position
              )}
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
          <Select
            label="Grade"
            name="grade"
            required={!player}
            value={form.grade}
            onChange={(e) => update("grade", e.target.value)}
            options={withSaved(GRADE_OPTIONS, saved.grade)}
            placeholder="Select grade"
            error={errors.grade}
            labelClassName={FIELD_LABEL}
          />
          <Select
            label="Class of"
            name="classOf"
            value={form.classOf}
            onChange={(e) => update("classOf", e.target.value)}
            options={withSaved(classOfOptions(), saved.classOf)}
            placeholder="Select year"
            error={errors.classOf}
            labelClassName={FIELD_LABEL}
          />
        </div>
      </SectionCard>

      {player ? (
        // Parents are edited on the Parents tab; here, the player's own contact.
        <SectionCard title="Player contact" relaxed>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Input
              label="Email"
              optional
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="jaylen.brooks@gmail.com"
              error={errors.email}
              labelClassName={FIELD_LABEL}
            />
            <PhoneInput
              label={<>Phone{OPTIONAL}</>}
              name="phone"
              value={form.phone}
              onValueChange={(v) => update("phone", v)}
              error={errors.phone}
              labelClassName="leading-6"
            />
          </div>
        </SectionCard>
      ) : (
        <SectionCard title="Parent / guardian" relaxed>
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
            <Select
              label="Relationship"
              name="relationship"
              value={form.relationship}
              onChange={(e) => update("relationship", e.target.value)}
              options={RELATIONSHIP_OPTIONS}
              placeholder="Select relationship"
              error={errors.relationship}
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
              label={<>Phone{OPTIONAL}</>}
              name="parentPhone"
              value={form.parentPhone}
              onValueChange={(v) => update("parentPhone", v)}
              error={errors.parentPhone}
              labelClassName="leading-6"
            />
          </div>
        </SectionCard>
      )}

      {player && (
        <ConfirmModal
          isOpen={removing}
          onClose={() => setRemoving(false)}
          title="Remove Player"
          message={removePlayerMessage(player)}
          confirmLabel="Remove"
          busyLabel="Removing…"
          destructive
          onConfirm={() => remove(player)}
        />
      )}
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
  return <PlayerForm team={found.team} sport={found.department.name} />;
}
