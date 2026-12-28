"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import PhoneInput from "@/components/common/phone-input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import Toggle from "@/components/common/toggle";
import WizardFooter from "@/components/common/wizard-footer";
import { addStaffPageSchema } from "@/components/organization/teams/team-details/add-staff/schema";
import FormPage, { FIELD_HINT, FIELD_LABEL } from "@/components/common/form-page";
import { findTeam, useOrgTeams, type DepartmentTeam } from "@/components/organization/teams/use-org-teams";
import { useSetup } from "@/context/setup";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { cn } from "@/utils/cn";
import { validateAndSetErrors } from "@/utils/validation";

// The roles the staff API takes today; Team Manager, Scorekeeper and Videographer are in the design's list but
// not in the API yet.
const ROLE_OPTIONS = [
  { label: "Head Coach", value: "HEAD_COACH" },
  { label: "Assistant Coach", value: "ASSISTANT_COACH" },
];

// Not saved by the API yet: the design's access switches, shown as drawn.
const ACCESS = [
  { label: "Can approve scorekeeper and videographer requests", on: false },
  { label: "Can edit roster", on: false },
  { label: "Can score games", on: true },
];

const INITIAL = { firstName: "", lastName: "", email: "", phone: "", role: "" };
type Form = typeof INITIAL;

const idOf = (body: unknown) => (Array.isArray(body) ? body[0] : (body as { id?: string } | undefined))?.id;

function AddStaffForm({ team }: { team: DepartmentTeam }) {
  const router = useRouter();
  const { savedSchool } = useSetup();
  const [form, setForm] = useState<Form>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const detailsHref = routes.ui.teamDetails(team.id, "staff");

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
    setErrors({});
    window.scrollTo({ top: 0 });
  };

  return (
    <FormPage
      back={{ href: detailsHref, label: `Back to ${team.name}` }}
      title="Add staff member"
      description={[team.name, savedSchool?.teamName || savedSchool?.name].filter(Boolean).join(" · ")}
      info={{
        title: "One head coach",
        body: "A team can have only one Head Coach. Choosing Head Coach for someone else moves the current one to Assistant Coach.",
      }}
      actions={
        <Button
          variant="glass"
          label="Save & Add Another Staff"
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
          primaryLabel={saving ? "Saving…" : "Save & Send Invite"}
          onPrimary={() => void save(true)}
          primaryDisabled={saving}
        />
      }
    >
      <SectionCard title="Staff member">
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
            required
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

      <SectionCard title="Role & access">
        <div className="flex flex-col gap-2">
          <Select
            label="Role"
            name="role"
            required
            value={form.role}
            onChange={(e) => update("role", e.target.value)}
            options={ROLE_OPTIONS}
            placeholder="Select role"
            error={errors.role}
            labelClassName={FIELD_LABEL}
          />
          {!errors.role && (
            <p className={cn("text-sm", FIELD_HINT)}>
              Head Coach (one per team), Assistant Coach, Team Manager, Scorekeeper, Videographer
            </p>
          )}
        </div>
        {ACCESS.map((a) => (
          <Toggle key={a.label} label={a.label} labelPosition="right" checked={a.on} onChange={() => {}} disabled />
        ))}
      </SectionCard>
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
  return <AddStaffForm team={found.team} />;
}
