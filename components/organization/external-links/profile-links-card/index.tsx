"use client";

import { useState } from "react";
import Input from "@/components/common/input";
import type { ProfileLinksConfig } from "@/components/organization/external-links/data";
import LinkCard, { LINK_LABEL_CLASS, linkInputClass } from "@/components/organization/external-links/link-card";
import type { LinkStatus } from "@/components/organization/external-links/status-chip";
import { useOrganizationForm } from "@/components/organization/org-form/use-organization-form";

type Field = ProfileLinksConfig["fields"][number]["field"];

interface ProfileLinksCardProps {
  config: ProfileLinksConfig;
}

// Figma External Links "Website" / "Social media" cards (1025:5458): links kept on the organisation profile,
// saved with it (the same save as the Profile page) and never tested, so a saved one reads "Not testable" like
// the team store.
export default function ProfileLinksCard({ config }: ProfileLinksCardProps) {
  const { savedSchool, save, saving, errors, clearError } = useOrganizationForm();

  const savedOf = (field: Field) => ((savedSchool?.[field] as string | null | undefined) ?? "").trim();
  const saved = Object.fromEntries(config.fields.map(({ field }) => [field, savedOf(field)])) as Record<Field, string>;
  const [values, setValues] = useState(saved);

  // Show the saved links once the school arrives, and again after a save, leaving a field being edited alone
  // (React's "adjust state on prop change" pattern).
  const [synced, setSynced] = useState(saved);
  if (config.fields.some(({ field }) => saved[field] !== synced[field])) {
    setSynced(saved);
    setValues((prev) => {
      const next = { ...prev };
      for (const { field } of config.fields) if (prev[field].trim() === synced[field]) next[field] = saved[field];
      return next;
    });
  }

  const trimmed = Object.fromEntries(config.fields.map(({ field }) => [field, values[field].trim()])) as Record<
    Field,
    string
  >;
  const changed = (field: Field) => trimmed[field] !== saved[field];
  const dirty = config.fields.some(({ field }) => changed(field));
  const status: LinkStatus = dirty
    ? "unsaved"
    : config.fields.every(({ field }) => !saved[field])
      ? "not-set"
      : "not-testable";

  const onSave = () =>
    save(
      config.fields.map(({ field }) => field),
      {
        values: trimmed,
        successMessage: config.id === "website" ? "Website link saved." : "Social links saved.",
      }
    );

  return (
    <LinkCard
      title={config.title}
      description={config.description}
      status={status}
      footer={dirty ? "Not saved yet" : ""}
      saveLabel={config.saveLabel}
      saving={saving}
      // The profile save sends the whole organisation, so not before it has loaded.
      canSave={dirty && !!savedSchool}
      onSave={onSave}
    >
      {config.fields.map(({ field, label, placeholder }) => (
        <Input
          key={field}
          label={label}
          name={`external-link-${field}`}
          value={values[field]}
          onChange={(e) => {
            const value = e.target.value;
            setValues((prev) => ({ ...prev, [field]: value }));
            clearError(field);
          }}
          placeholder={placeholder}
          error={errors[field]}
          labelClassName={LINK_LABEL_CLASS}
          inputClassName={linkInputClass({ dirty: changed(field) })}
          autoComplete="url"
        />
      ))}
    </LinkCard>
  );
}
