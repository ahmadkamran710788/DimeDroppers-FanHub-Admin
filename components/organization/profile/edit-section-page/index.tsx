"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import FormPage from "@/components/common/form-page";
import Loader from "@/components/common/loader";
import SectionCard from "@/components/common/section-card";
import WizardFooter from "@/components/common/wizard-footer";
import DetailEmpty from "@/components/organization/media/detail-empty";
import BrandingFields from "@/components/organization/org-form/branding-fields";
import ContactFields from "@/components/organization/org-form/contact-fields";
import DescriptionField from "@/components/organization/org-form/description-field";
import LocationFields from "@/components/organization/org-form/location-fields";
import OrgTeamFields from "@/components/organization/org-form/org-team-fields";
import SocialFields from "@/components/organization/org-form/social-fields";
import SportLevelFields from "@/components/organization/org-form/sport-level-fields";
import { useOrganizationForm } from "@/components/organization/org-form/use-organization-form";
import { SECTIONS, type SectionKey } from "@/components/organization/profile/sections";
import { useSetup } from "@/context/setup";
import { routes } from "@/utils/routes";

// One Organization Profile section edited on its own page (Figma 9.2 "Edit organization & team"): back link,
// the title and where the details show, the section's fields in a card beside "What happens next?", and
// Cancel / Save Changes in the bottom bar. Saving returns to the profile.
export default function EditSectionPage({ section }: { section: SectionKey }) {
  const router = useRouter();
  const org = useOrganizationForm();
  const { savedSchool, saving } = org;
  // Until the saved organisation loads, a loader; if it can't be read, the reason and a retry — never an
  // empty form that would save blanks over it.
  const { isLoading, error, refreshSchool } = useSetup();
  const def = SECTIONS[section];
  const back = () => router.push(routes.ui.profile);

  const save = async () => {
    if (await org.save(def.fields)) back();
  };

  if (!savedSchool) {
    return isLoading || !error ? (
      <Loader className="m-10" />
    ) : (
      <div className="flex flex-col items-start gap-6 rounded-xl border border-white/10 bg-white/5 p-6">
        <DetailEmpty title="Couldn't load your profile" message={error} />
        <Button variant="outline" label="Try again" onClick={() => void refreshSchool()} />
      </div>
    );
  }

  const fields: Record<SectionKey, ReactNode> = {
    orgTeam: <OrgTeamFields {...org} />,
    sportLevel: <SportLevelFields {...org} />,
    location: <LocationFields {...org} />,
    description: <DescriptionField {...org} />,
    contact: <ContactFields {...org} />,
    social: <SocialFields {...org} />,
    branding: <BrandingFields {...org} existingLogoUrl={savedSchool.logoUrl ?? undefined} onLogo={org.setLogo} />,
  };

  return (
    <FormPage
      back={{ href: routes.ui.profile, label: "Back to Organization Profile" }}
      title={`Edit ${def.title}`}
      description={def.description}
      info={{ title: "What happens next?", body: def.info }}
      footer={
        <WizardFooter
          onBack={back}
          backLabel="Cancel"
          // Figma's Cancel: 24px either side of the label.
          backClassName="px-6"
          primaryLabel={saving ? "Saving…" : "Save Changes"}
          onPrimary={() => void save()}
          primaryDisabled={saving}
        />
      }
    >
      <SectionCard title={def.title} relaxed>
        {fields[section]}
      </SectionCard>
    </FormPage>
  );
}
