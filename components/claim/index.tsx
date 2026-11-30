"use client";

import { useState } from "react";

import AuthCard from "@/components/auth/auth-card";
import TypeStep from "./type-step";
import EntityStep from "./entity-step";
import EmailStep from "./email-step";
import { searchOrganizations, searchDistricts, type ClaimEntity, type ClaimKind } from "./data";

// What each kind's search step shows. The search function is the only real difference between them —
// organizations hit the school-search API, districts their own (dummy for now).
const STEP_COPY: Record<ClaimKind, { label: string; placeholder: string; subtitle: string; empty: string; error: string; search: typeof searchOrganizations }> = {
  organization: {
    label: "Organization",
    placeholder: "Search by name or location",
    subtitle: "Find your organization and claim it to continue.",
    empty: "No organizations found.",
    error: "Couldn't load organizations. Please try again.",
    search: searchOrganizations,
  },
  district: {
    label: "District",
    placeholder: "Search by name or location",
    subtitle: "Find your district and claim it to continue.",
    empty: "No districts found.",
    error: "Couldn't load districts. Please try again.",
    search: searchDistricts,
  },
};

// Claim wizard. Step 0 picks the kind (Organization / District). Step 1 finds the specific one from the
// list (Claim button); step 2 collects the email and submits to that kind's claim endpoint. Keeping the
// kind and the picked entity here lets Back walk the wizard back one stage at a time.
export default function ClaimRegistration() {
  const [kind, setKind] = useState<ClaimKind | null>(null);
  const [entity, setEntity] = useState<ClaimEntity | null>(null);

  // Card width by stage: the type step shows two cards; the district email step shows the form beside the
  // school list. Both need more room than the single-column wizard.
  const size = !kind ? "md" : kind === "district" && entity ? "lg" : "sm";

  return (
    <AuthCard size={size}>
      {!kind ? (
        <TypeStep onSelect={setKind} />
      ) : !entity ? (
        <EntityStep
          label={STEP_COPY[kind].label}
          placeholder={STEP_COPY[kind].placeholder}
          subtitle={STEP_COPY[kind].subtitle}
          emptyText={STEP_COPY[kind].empty}
          errorText={STEP_COPY[kind].error}
          search={STEP_COPY[kind].search}
          onClaim={setEntity}
          onBack={() => setKind(null)}
        />
      ) : (
        <EmailStep kind={kind} entity={entity} onBack={() => setEntity(null)} />
      )}
    </AuthCard>
  );
}
