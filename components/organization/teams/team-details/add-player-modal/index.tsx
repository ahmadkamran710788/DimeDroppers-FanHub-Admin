"use client";

import { useState } from "react";
import Button from "@/components/common/button";
import FileUpload from "@/components/common/file-upload";
import Input from "@/components/common/input";
import Modal from "@/components/common/modal";
import ModalActions from "@/components/common/modal-actions";
import PhoneInput from "@/components/common/phone-input";
import Select from "@/components/common/select";
import { addPlayerSchema, editPlayerSchema } from "@/components/organization/teams/team-details/add-player-modal/schema";
import {
  classOfOptions,
  GRADE_OPTIONS,
  MULTIPART,
  PLAYER_PHOTO_ACCEPT,
  playerBody,
  playerPhotoError,
  withSaved,
} from "@/components/organization/teams/team-details/roster-options";
import type { RosterPlayer } from "@/components/organization/teams/team-details/use-team-players";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";

const INITIAL = { firstName: "", lastName: "", number: "", position: "", grade: "", classOf: "", email: "", phone: "" };
// Sent as numbers; the rest as text.
const NUMERIC: (keyof Form)[] = ["grade", "classOf"];
type Form = typeof INITIAL;

const formFor = (p: RosterPlayer): Form => ({
  firstName: p.firstName,
  lastName: p.lastName,
  number: p.number,
  position: p.position,
  grade: p.grade ? String(p.grade) : "",
  classOf: p.classOf ? String(p.classOf) : "",
  email: p.email,
  phone: p.phone,
});

interface AddPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  // The school team the player is on (its schoolTeamId).
  teamId: string;
  // Set to edit this player instead of adding one.
  player?: RosterPlayer | null;
  // Called after the player is saved, so the roster can reload.
  onSaved: (name: string) => void;
}

// Popup for adding a player to a school team's roster (name and jersey number), or editing one (also photo, position,
// grade, class of, email and phone). Inviting to Fan Hub is a separate step.
export default function AddPlayerModal({ isOpen, onClose, teamId, player, onSaved }: AddPlayerModalProps) {
  // Mount it per open (the Players tab does) so an edit starts from its player.
  const [form, setForm] = useState<Form>(() => (player ? formFor(player) : INITIAL));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Edit: a new photo to upload, or the saved one removed (the trash button on it).
  const [photo, setPhoto] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  const update = (key: keyof Form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const close = () => {
    setForm(INITIAL);
    setErrors({});
    onClose();
  };

  const name = () => [form.firstName.trim(), form.lastName.trim()].filter(Boolean).join(" ");

  const add = async () => {
    if (!(await validateAndSetErrors(addPlayerSchema, form, setErrors))) return;
    const lastName = form.lastName.trim();
    const number = form.number.trim();
    setSaving(true);
    // Errors (e.g. the jersey number is taken) are toasted by apiCall.
    const result = await apiCall({
      endpoint: routes.api.rosterSchoolTeamPlayers(teamId),
      method: "POST",
      data: { firstName: form.firstName.trim(), ...(lastName && { lastName }), ...(number && { number }) },
      showSuccessToast: true,
      successMessage: "Player added",
    });
    setSaving(false);
    if (!result.success) return;
    onSaved(name());
    close();
  };

  // Sends only what changed; a cleared optional field is sent as null. A new photo goes as multipart with the
  // changes; a removed one as removePhoto. apiCall toasts a refusal (e.g. 409, the jersey number is taken).
  const edit = async (p: RosterPlayer) => {
    if (errors.photo) return;
    if (!(await validateAndSetErrors(editPlayerSchema, form, setErrors))) return;
    const before = formFor(p);
    const changes: Record<string, string | number | boolean | null> = {};
    for (const key of Object.keys(INITIAL) as (keyof Form)[]) {
      const value = form[key].trim();
      if (value === before[key].trim()) continue;
      if (!value) changes[key] = key === "firstName" ? value : null;
      else changes[key] = NUMERIC.includes(key) ? Number(value) : value;
    }
    if (removePhoto && !photo) changes.removePhoto = true;
    if (Object.keys(changes).length === 0 && !photo) return close();
    setSaving(true);
    const result = await apiCall({
      endpoint: routes.api.rosterSchoolPlayer(teamId, p.id),
      method: "PATCH",
      data: playerBody(changes, photo),
      ...(photo && { headers: MULTIPART }),
      showSuccessToast: true,
      successMessage: `${name()} updated`,
    });
    setSaving(false);
    if (!result.success) return;
    onSaved(name());
    close();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={player ? "Edit Player" : "Add Player"}
      className="max-w-[min(520px,calc(100vw-2rem))] items-stretch"
    >
      <div className="w-full flex flex-col gap-5">
        {player && (
          <div className="flex flex-col gap-2">
            <FileUpload
              label="Photo (Optional)"
              tone="light"
              helperText="PNG, JPG or WEBP · up to 5 MB"
              prompt="Drag & Drop a player photo here."
              accept={PLAYER_PHOTO_ACCEPT}
              existingUrl={removePhoto ? undefined : (player.photoUrl ?? undefined)}
              onFile={(file) => {
                const problem = playerPhotoError(file);
                setPhoto(problem ? null : file);
                setErrors((prev) => ({ ...prev, photo: problem ?? "" }));
              }}
              onClear={() => {
                setPhoto(null);
                setRemovePhoto(true);
                setErrors((prev) => ({ ...prev, photo: "" }));
              }}
            />
            {errors.photo && <p className="text-xs text-red-500">{errors.photo}</p>}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="First Name"
            name="playerFirstName"
            required
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            placeholder="Jordan"
            error={errors.firstName}
          />
          <Input
            label="Last Name (Optional)"
            name="playerLastName"
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            placeholder="Taylor"
            error={errors.lastName}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Jersey # (Optional)"
            name="playerNumber"
            value={form.number}
            onChange={(e) => update("number", e.target.value)}
            placeholder="14"
            error={errors.number}
          />
          {player && (
            <Input
              label="Position (Optional)"
              name="playerPosition"
              value={form.position}
              onChange={(e) => update("position", e.target.value)}
              placeholder="Guard"
              error={errors.position}
            />
          )}
        </div>
        {player && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Grade"
                name="playerGrade"
                value={form.grade}
                onChange={(e) => update("grade", e.target.value)}
                options={withSaved(GRADE_OPTIONS, formFor(player).grade)}
                placeholder="Select grade"
                error={errors.grade}
              />
              <Select
                label="Class of (Optional)"
                name="playerClassOf"
                value={form.classOf}
                onChange={(e) => update("classOf", e.target.value)}
                options={withSaved(classOfOptions(), formFor(player).classOf)}
                placeholder="Select year"
                error={errors.classOf}
              />
            </div>
            <Input
              label="Email (Optional)"
              name="playerEmail"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="name@example.com"
              error={errors.email}
            />
            <PhoneInput
              label="Phone (Optional)"
              name="playerPhone"
              value={form.phone}
              onValueChange={(v) => update("phone", v)}
              error={errors.phone}
              labelClassName="text-midnight-navy"
            />
          </>
        )}
      </div>
      <ModalActions>
        <Button label="Cancel" variant="secondary" onClick={close} fullWidth />
        <Button
          label={saving ? (player ? "Saving…" : "Adding…") : player ? "Save Changes" : "Add Player"}
          variant="cta"
          onClick={() => void (player ? edit(player) : add())}
          disabled={saving}
          fullWidth
        />
      </ModalActions>
    </Modal>
  );
}
