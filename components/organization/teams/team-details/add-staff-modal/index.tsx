"use client";

import { useState, type ReactNode } from "react";
import { Calculator, Check, ClipboardList, UserStar, Video } from "lucide-react";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import Modal from "@/components/common/modal";
import ModalActions from "@/components/common/modal-actions";
import PhoneInput from "@/components/common/phone-input";
import Toggle from "@/components/common/toggle";
import { addStaffSchema, editImportedStaffSchema } from "@/components/organization/teams/team-details/add-staff-modal/schema";
import {
  ACCESS_SWITCHES,
  ROLE_ACCESS,
  ROLE_TITLE,
  accessFor,
  isStaffRole,
  type AccessKey,
  type AccessOverrides,
  type StaffRole,
} from "@/components/organization/teams/team-details/staff-roles";
import type { TeamStaffMember } from "@/components/organization/teams/team-details/use-team-staff";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { cn } from "@/utils/cn";
import { validateAndSetErrors } from "@/utils/validation";

const ICON = "size-6";
const ROLES: { role: StaffRole; description: string; icon: ReactNode }[] = [
  { role: "HEAD_COACH", description: "Leads the team and its staff.", icon: <UserStar className={ICON} strokeWidth={1.75} /> },
  {
    role: "ASSISTANT_COACH",
    description: "Supports the head coach at practices and games.",
    icon: <ClipboardList className={ICON} strokeWidth={1.75} />,
  },
  { role: "SCOREKEEPER", description: "Keeps the official score at games.", icon: <Calculator className={ICON} strokeWidth={1.75} /> },
  { role: "VIDEOGRAPHER", description: "Films the team's games.", icon: <Video className={ICON} strokeWidth={1.75} /> },
];

const INITIAL = { role: "" as StaffRole | "", name: "", email: "", phone: "" };
type Form = typeof INITIAL;

// The edit form starts from the entry; an imported title (role OTHER) leaves no role picked.
const formFor = (m: TeamStaffMember): Form => ({
  role: isStaffRole(m.roleValue) ? m.roleValue : "",
  name: m.name,
  email: m.email,
  phone: m.phone,
});

const splitName = (name: string) => {
  const [firstName, ...rest] = name.trim().split(/\s+/);
  return { firstName, lastName: rest.length > 0 ? rest.join(" ") : null };
};

const LABEL = "text-midnight-navy";

interface AddStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  // The team they join (its schoolTeamId).
  teamId: string;
  // Set to edit this entry instead of adding a new one.
  member?: TeamStaffMember | null;
  // Called after the staff member is saved, so the staff list can reload.
  onSaved: (name: string) => void;
}

// Popup for adding a staff member (pick a role, then their details and access), or editing one.
export default function AddStaffModal({ isOpen, onClose, teamId, member, onSaved }: AddStaffModalProps) {
  // Mount it per open (the Staff tab does) so an edit starts from the entry it was opened for.
  const [form, setForm] = useState<Form>(() => (member ? formFor(member) : INITIAL));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // The switches changed here; the others show the saved access, or the role's default once the role changes.
  const [overrides, setOverrides] = useState<AccessOverrides>({});
  const savedAccess = member ? (member.access ?? ROLE_ACCESS[member.roleValue]) : undefined;
  const roleChanged = !!member && !!form.role && form.role !== member.roleValue;
  const access = accessFor(form.role || (member?.roleValue ?? ""), overrides, roleChanged ? undefined : savedAccess);
  // The invitation is keyed by the email, so the API refuses to change it while one is
  // pending or the coach is on the team.
  const emailLocked =
    !!member && (member.invitationStatus === "ACTIVE" || (member.invitationStatus === "INVITED" && !member.invitationExpired));

  const update = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const close = () => {
    setForm(INITIAL);
    setOverrides({});
    setErrors({});
    onClose();
  };

  // Sends only what changed; a cleared last name or phone is sent as null.
  const saveEdit = async (m: TeamStaffMember) => {
    const schema = m.roleValue === "OTHER" ? editImportedStaffSchema : addStaffSchema;
    if (!(await validateAndSetErrors(schema, form, setErrors))) return;
    const before = formFor(m);
    const { firstName, lastName } = splitName(form.name);
    const email = form.email.trim();
    // A switch is sent when it now differs from what is saved, or with a new role so it stays as set.
    const accessChanges = Object.fromEntries(
      (Object.keys(overrides) as AccessKey[])
        .filter((key) => roleChanged || overrides[key] !== savedAccess?.[key])
        .map((key) => [key, overrides[key]])
    );
    const changes: Record<string, unknown> = {
      ...(form.role && form.role !== before.role && { role: form.role }),
      ...accessChanges,
      ...(form.name.trim() !== before.name && { firstName, lastName }),
      ...(email.toLowerCase() !== before.email.toLowerCase() && { email }),
      ...(form.phone !== before.phone && { phone: form.phone || null }),
    };
    if (Object.keys(changes).length === 0) return close();
    setSaving(true);
    // Errors (e.g. the email is already on this team's staff) are toasted by apiCall.
    const result = await apiCall({
      endpoint: routes.api.rosterStaffMember(m.id),
      method: "PATCH",
      data: changes,
    });
    setSaving(false);
    if (!result.success) return;
    onSaved(form.name.trim());
    close();
  };

  const save = async () => {
    if (member) return saveEdit(member);
    if (!(await validateAndSetErrors(addStaffSchema, form, setErrors))) return;
    const { firstName, lastName } = splitName(form.name);
    setSaving(true);
    // Adds them to the staff list only; inviting them to Fan Hub is a separate step.
    // Errors (e.g. someone with this email is already on the staff) are toasted by apiCall.
    const result = await apiCall({
      endpoint: routes.api.rosterStaff,
      method: "POST",
      data: {
        schoolTeamId: teamId,
        role: form.role,
        firstName,
        ...(lastName && { lastName }),
        email: form.email.trim(),
        ...(form.phone && { phone: form.phone }),
        ...overrides,
      },
    });
    setSaving(false);
    if (!result.success) return;
    onSaved(form.name.trim());
    close();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={member ? "Edit Staff" : "Add Staff"}
      // Scrolls inside on short screens (four role cards and the access switches make it tall).
      className="max-w-[min(560px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto items-stretch"
    >
      <div className="w-full flex flex-col gap-5">
        {/* Role */}
        <div className="flex flex-col gap-2">
          <span className="text-base font-medium text-midnight-navy">
            Role<span className="text-error"> *</span>
          </span>
          <div role="radiogroup" aria-label="Staff role" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ROLES.map(({ role, description, icon }) => {
              const selected = form.role === role;
              return (
                <button
                  key={role}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => update("role", role)}
                  className={cn(
                    "relative text-left rounded-[12px] border-2 p-4 flex flex-col gap-2 transition-colors",
                    selected ? "border-steel-blue bg-steel-blue/10" : "border-[rgba(11,28,45,0.12)] hover:border-steel-blue/50"
                  )}
                >
                  {selected && (
                    <span className="absolute top-3 right-3 size-5 rounded-full bg-steel-blue flex items-center justify-center">
                      <Check className="size-3.5 text-white" strokeWidth={3} />
                    </span>
                  )}
                  <span className="size-10 rounded-full bg-[#F5F6F8] text-steel-blue flex items-center justify-center">{icon}</span>
                  <span className="text-base font-semibold text-midnight-navy">
                    {member ? ROLE_TITLE[role] : `Add ${ROLE_TITLE[role]}`}
                  </span>
                  <span className="text-sm text-midnight-navy/60">{description}</span>
                </button>
              );
            })}
          </div>
          {errors.role && <p className="text-sm text-error">{errors.role}</p>}
          {member?.roleValue === "OTHER" && !form.role && (
            <p className="text-sm text-midnight-navy/60">{`Keeps the imported title "${member.role}" unless you pick a role.`}</p>
          )}
        </div>

        {/* Details */}
        <Input
          label="Full Name"
          name="staffName"
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="Alex Morgan"
          error={errors.name}
        />
        <div className="flex flex-col gap-1">
          <Input
            label="Email"
            name="staffEmail"
            type="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="alex@school.edu"
            error={errors.email}
            disabled={emailLocked}
          />
          {emailLocked && (
            <p className="text-sm text-midnight-navy/60">
              The email can&apos;t change while an invitation is pending or the coach is on the team.
            </p>
          )}
        </div>
        <PhoneInput
          label="Phone (Optional)"
          name="staffPhone"
          value={form.phone}
          onValueChange={(v) => update("phone", v)}
          error={errors.phone}
          labelClassName={LABEL}
        />

        {/* Access */}
        <div className="flex flex-col gap-3">
          <span className="text-base font-medium text-midnight-navy">Access</span>
          {ACCESS_SWITCHES.map(({ key, label }) => (
            <Toggle
              key={key}
              label={label}
              labelPosition="right"
              labelClassName="text-midnight-navy"
              checked={access[key]}
              onChange={(on) => setOverrides((prev) => ({ ...prev, [key]: on }))}
            />
          ))}
        </div>
      </div>
      <ModalActions>
        <Button label="Cancel" variant="secondary" onClick={close} fullWidth />
        <Button
          label={saving ? (member ? "Saving…" : "Adding…") : member ? "Save Changes" : "Add Staff"}
          variant="cta"
          onClick={save}
          disabled={saving}
          fullWidth
        />
      </ModalActions>
    </Modal>
  );
}
