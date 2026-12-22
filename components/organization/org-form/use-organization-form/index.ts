"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import type * as yup from "yup";
import { useSetup } from "@/context/setup";
import {
  INITIAL_ORG_FORM,
  orgFormFromSchool,
  orgFormToFormData,
  orgSchema,
  type OrgFormState,
} from "@/components/organization/org-form/form";
import { useAuth } from "@/context/auth";
import { backendFetch } from "@/utils/api-call";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";

// Organization profile form state + save. Prefills from the saved school and creates or
// updates it. Used by the Setup Wizard step and the Profile page edit dialogs.
export function useOrganizationForm() {
  const { savedSchool, refreshSchool } = useSetup();
  // /me carries the organisation type the panel is built from (school or tournament).
  const { refreshProfile } = useAuth();
  const [form, setForm] = useState<OrgFormState>(INITIAL_ORG_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  // Prefill whenever the saved school (re)loads — React's "adjust state on prop change"
  // pattern, so a refreshSchool() after save shows the stored values.
  const [syncedSchool, setSyncedSchool] = useState<typeof savedSchool | undefined>(undefined);
  if (savedSchool !== syncedSchool) {
    setSyncedSchool(savedSchool);
    if (savedSchool) {
      setForm((prev) => orgFormFromSchool(savedSchool, prev));
      if (savedSchool.logoUrl) setLogoUrl(savedSchool.logoUrl);
    }
  }

  const clearError = (field: keyof OrgFormState) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const set =
    (field: keyof OrgFormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      clearError(field);
    };

  const setValue = (field: keyof OrgFormState) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    clearError(field);
  };

  const setLogo = (file: File | null, url: string | null) => {
    setLogoFile(file);
    setLogoUrl(url ?? savedSchool?.logoUrl ?? null);
  };

  // Discard unsaved edits (e.g. a cancelled edit dialog) back to the saved school.
  const reset = () => {
    setForm(savedSchool ? orgFormFromSchool(savedSchool) : INITIAL_ORG_FORM);
    setLogoFile(null);
    setLogoUrl(savedSchool?.logoUrl ?? null);
    setErrors({});
  };

  // Validates `fields` (all fields when omitted), then creates the school on first save or
  // updates the existing one. Returns true on success. `values` are saved over the form (a card that keeps
  // its own fields, e.g. External Links' Website / Social media); `successMessage` replaces "Profile updated".
  const save = async (
    fields?: (keyof OrgFormState)[],
    options?: { values?: Partial<OrgFormState>; successMessage?: string }
  ): Promise<boolean> => {
    const data = options?.values ? { ...form, ...options.values } : form;
    // Only fields the schema knows (colours / logo have no rules).
    type SchemaField = keyof typeof orgSchema.fields;
    const picked = fields?.filter((f): f is SchemaField => f in orgSchema.fields);
    const schema = (picked ? orgSchema.pick(picked) : orgSchema) as yup.ObjectSchema<Record<string, unknown>>;
    if (!(await validateAndSetErrors(schema, data, setErrors))) return false;

    const existingSchoolId = sessionStorage.getItem("fanhub:schoolId");
    const body = orgFormToFormData(data, logoFile);

    setSaving(true);
    try {
      // backendFetch (not apiCall): the body is multipart (logo file), and fetch must set
      // the multipart boundary itself — so no Content-Type header here.
      const res = existingSchoolId
        ? await backendFetch(routes.api.updateSchool(existingSchoolId), { method: "PUT", body })
        : await backendFetch(routes.api.createSchool, { method: "POST", body });
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(json?.message || `Failed to ${existingSchoolId ? "update" : "create"} school. Please try again.`);
        return false;
      }

      const schoolId = json?.data?.[0]?.school?.id ?? existingSchoolId;
      if (schoolId) sessionStorage.setItem("fanhub:schoolId", String(schoolId));
      if (data.teamName) sessionStorage.setItem("fanhub:teamName", data.teamName);

      setLogoFile(null);
      // Both, so a changed organisation type (or name, logo) shows across the panel straight away.
      await Promise.all([refreshSchool(), refreshProfile()]);
      toast.success(options?.successMessage ?? (existingSchoolId ? "Profile updated" : "School created"));
      return true;
    } catch {
      toast.error("Something went wrong. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { form, errors, logoUrl, saving, set, setValue, setLogo, reset, save, savedSchool, clearError };
}
