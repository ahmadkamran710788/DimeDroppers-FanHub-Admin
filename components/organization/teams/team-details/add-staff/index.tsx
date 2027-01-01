"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import Input from "@/components/common/input";
import PhoneInput from "@/components/common/phone-input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import Toggle from "@/components/common/toggle";
import WizardFooter from "@/components/common/wizard-footer";
import {
  addStaffPageSchema,
  editImportedStaffPageSchema,
  editStaffPageSchema,
} from "@/components/organization/teams/team-details/add-staff/schema";
import {
  ACCESS_SWITCHES,
  ROLE_ACCESS,
  STAFF_ROLE_OPTIONS,
  accessFor,
  isStaffRole,
  removeStaffMessage,
  type AccessKey,
  type AccessOverrides,
} from "@/components/organization/teams/team-details/staff-roles";
import type { TeamStaffMember } from "@/components/organization/teams/team-details/use-team-staff";
import FormPage, { FIELD_HINT, FIELD_LABEL } from "@/components/common/form-page";
import { findTeam, useOrgTeams, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import { useSetup } from "@/context/setup";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { cn } from "@/utils/cn";
import { validateAndSetErrors } from "@/utils/validation";

// Figma's field hints are Small Body 14/20.
const HINT = cn(FIELD_HINT, "leading-5");

const INITIAL = { firstName: "", lastName: "", email: "", phone: "", role: "" };
type Form = typeof INITIAL;

// The edit form starts from the entry; an imported title (role OTHER) leaves no role picked.
const formFor = (m: TeamStaffMember): Form => ({
  firstName: m.firstName,
  lastName: m.lastName,
  email: m.email,
  phone: m.phone,
  role: isStaffRole(m.roleValue) ? m.roleValue : "",
});

const idOf = (body: unknown) => (Array.isArray(body) ? body[0] : (body as { id?: string } | undefined))?.id;

interface StaffFormProps {
  team: DepartmentTeam;
  // Set to edit this entry (Edit staff member) instead of adding one (Figma 3.9).
  member?: TeamStaffMember;
}

// Add staff member (Figma 3.9), and Edit staff member in the same layout.
export function StaffForm({ team, member }: StaffFormProps) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const [form, setForm] = useState<Form>(() => (member ? formFor(member) : INITIAL));
  const [errors, setErrors] = useState<Record<string, string>>({});
  // The switches changed here. The others follow the role (the server applies the same defaults); on an edit they
  // show the saved access until the role changes.
  const [overrides, setOverrides] = useState<AccessOverrides>({});
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const savedAccess = member ? (member.access ?? ROLE_ACCESS[member.roleValue]) : undefined;
  const roleChanged = !!member && !!form.role && form.role !== member.roleValue;
  const access = accessFor(form.role || (member?.roleValue ?? ""), overrides, roleChanged ? undefined : savedAccess);
  const detailsHref = routes.ui.teamDetails(team.id, "staff");
  // The invitation is keyed by the email, so the API refuses to change it while one is pending or they are on the team.
  const emailLocked =
    !!member && (member.invitationStatus === "ACTIVE" || (member.invitationStatus === "INVITED" && !member.invitationExpired));

  const update = (key: keyof Form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  // Adds the staff member, then emails their invitation. apiCall toasts a refusal (e.g. someone with this email
  // is already on the staff). If only the invitation fails, the member stays on the staff list, where it can be
  // sent again. Figma 3.9: "Save" only adds them (the invite can be sent later from the staff list), "Save & Send
  // Invite" also invites them, and "Save & Add Another Staff" invites them and clears the form for the next one.
  const save = async (invite: boolean, another = false) => {
    if (!(await validateAndSetErrors(addStaffPageSchema, form, setErrors))) return;
    const email = form.email.trim();
    setSaving(true);
    const added = await apiCall<{ data: unknown }>({
      endpoint: routes.api.rosterStaff,
      method: "POST",
      data: {
        schoolTeamId: team.id,
        role: form.role,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email,
        ...(form.phone && { phone: form.phone }),
        ...overrides,
      },
    });
    const staffId = added.success ? idOf(added.data?.data) : undefined;
    if (!added.success) return setSaving(false);
    if (staffId && invite) {
      await apiCall({
        endpoint: routes.api.rosterStaffInvite(staffId),
        method: "POST",
        showSuccessToast: true,
        successMessage: `Invitation sent to ${email}`,
      });
    }
    setSaving(false);
    if (!another) return router.push(detailsHref);
    setForm(INITIAL);
    setOverrides({});
    setErrors({});
    window.scrollTo({ top: 0 });
  };

  // Sends only what changed; a cleared last name or phone is sent as null. A switch is sent when it now differs from
  // what is saved, or with a new role so it stays as set. apiCall toasts a refusal (e.g. 409, the only Head Coach).
  const saveEdit = async (m: TeamStaffMember) => {
    const schema = m.roleValue === "OTHER" ? editImportedStaffPageSchema : editStaffPageSchema;
    if (!(await validateAndSetErrors(schema, form, setErrors))) return;
    const before = formFor(m);
    const email = form.email.trim();
    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const accessChanges = Object.fromEntries(
      (Object.keys(overrides) as AccessKey[])
        .filter((key) => roleChanged || overrides[key] !== savedAccess?.[key])
        .map((key) => [key, overrides[key]])
    );
    const changes: Record<string, unknown> = {
      ...(form.role && form.role !== before.role && { role: form.role }),
      ...accessChanges,
      ...(firstName !== before.firstName && { firstName }),
      ...(lastName !== before.lastName && { lastName: lastName || null }),
      ...(email.toLowerCase() !== before.email.toLowerCase() && { email }),
      ...(form.phone !== before.phone && { phone: form.phone || null }),
    };
    if (Object.keys(changes).length === 0) return router.push(detailsHref);
    setSaving(true);
    const result = await apiCall({ endpoint: routes.api.rosterStaffMember(m.id), method: "PATCH", data: changes });
    setSaving(false);
    if (!result.success) return;
    toast.success(`${[firstName, lastName].filter(Boolean).join(" ")} updated`);
    router.push(detailsHref);
  };

  // Remove Staff on the edit page, as on the Staff tab; apiCall toasts a refusal (e.g. 409, the only Head Coach).
  const remove = async (m: TeamStaffMember) => {
    const result = await apiCall({
      endpoint: routes.api.rosterStaffMember(m.id),
      method: "DELETE",
      showSuccessToast: true,
      successMessage: `${m.name} removed from staff`,
    });
    if (result.success) router.push(detailsHref);
    return result.success;
  };

  return (
    <FormPage
      back={{ href: detailsHref, label: `Back to ${team.name}` }}
      title={member ? "Edit staff member" : "Add staff member"}
      description={[team.name, savedSchool?.teamName || savedSchool?.name].filter(Boolean).join(" · ")}
      info={{
        title: "Head coaches",
        body: "A team can have several Head Coaches and always keeps at least one. Add a Head Coach before an Assistant Coach.",
      }}
      actions={
        member ? undefined : (
          <Button
            variant="glass"
            label="Save & Add Another Staff"
            onClick={() => void save(true, true)}
            disabled={saving}
            className="px-6 shrink-0 self-start sm:self-auto"
          />
        )
      }
      footer={
        member ? (
          <WizardFooter
            onBack={() => router.push(detailsHref)}
            backLabel="Cancel"
            // Figma's Cancel: 24px either side of the label (101px).
            backClassName="px-6"
            destructiveLabel="Remove Staff"
            onDestructive={() => setRemoving(true)}
            destructiveDisabled={saving}
            primaryLabel={saving ? "Saving…" : "Save Changes"}
            onPrimary={() => void saveEdit(member)}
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
            primaryLabel={saving ? "Saving…" : "Save & Send Invite"}
            onPrimary={() => void save(true)}
            primaryDisabled={saving}
          />
        )
      }
    >
      <SectionCard title="Staff member" relaxed>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input
            label="First name"
            name="firstName"
            required
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            placeholder="Priya"
            error={errors.firstName}
            labelClassName={FIELD_LABEL}
          />
          <Input
            label="Last name"
            name="lastName"
            required={!member}
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            placeholder="Shah"
            error={errors.lastName}
            labelClassName={FIELD_LABEL}
          />
          <Input
            label="Email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="priya.shah@twinlakes.org"
            error={errors.email}
            disabled={emailLocked}
            hint={emailLocked ? "The email can't change while an invitation is pending or they are on the team." : undefined}
            hintClassName={HINT}
            labelClassName={FIELD_LABEL}
          />
          <PhoneInput
            label={
              <>
                Phone<span className="text-[#a8a8b2]"> (optional)</span>
              </>
            }
            name="phone"
            value={form.phone}
            onValueChange={(v) => update("phone", v)}
            error={errors.phone}
            labelClassName="leading-6"
          />
        </div>
      </SectionCard>

      <SectionCard title="Role & access" relaxed>
        <div className="flex flex-col gap-2">
          <Select
            label="Role"
            name="role"
            required={member?.roleValue !== "OTHER"}
            value={form.role}
            onChange={(e) => update("role", e.target.value)}
            options={STAFF_ROLE_OPTIONS}
            placeholder={member?.roleValue === "OTHER" ? member.role : "Select role"}
            error={errors.role}
            labelClassName={FIELD_LABEL}
          />
          {!errors.role && (
            <p className={cn("text-sm", HINT)}>
              {member?.roleValue === "OTHER" && !form.role
                ? `Keeps the imported title "${member.role}" unless you pick a role.`
                : "Head Coach, Assistant Coach, Scorekeeper, Videographer"}
            </p>
          )}
        </div>
        {/* Each switch starts at the role's default (or the saved access); one changed here stays as set when the role changes. */}
        {ACCESS_SWITCHES.map(({ key, label }) => (
          <Toggle
            key={key}
            label={label}
            labelPosition="right"
            // Figma: Inter Medium 16/24.
            labelClassName="leading-6"
            checked={access[key]}
            onChange={(on) => setOverrides((prev) => ({ ...prev, [key]: on }))}
          />
        ))}
      </SectionCard>

      {member && (
        <ConfirmModal
          isOpen={removing}
          onClose={() => setRemoving(false)}
          title="Remove Staff"
          message={removeStaffMessage(member)}
          confirmLabel="Remove"
          busyLabel="Removing…"
          destructive
          onConfirm={() => remove(member)}
        />
      )}
    </FormPage>
  );
}

// Add staff member (Figma 3.9) as a full page.
export default function AddStaffPage({ teamId }: { teamId: string }) {
  const { departments, loading } = useOrgTeams();
  const found = findTeam(departments, teamId);
  if (!found) {
    return (
      <p className="py-16 text-center text-sm text-white/60">{loading ? "Loading team…" : "This team could not be found."}</p>
    );
  }
  return <StaffForm team={found.team} />;
}
