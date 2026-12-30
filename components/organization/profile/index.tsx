"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import PageHeading from "@/components/common/page-heading";
import ProfileAvatar from "@/components/common/profile-avatar";
import DetailEmpty from "@/components/organization/media/detail-empty";
import DetailRows from "@/components/organization/profile/detail-rows";
import ProfileSection from "@/components/organization/profile/profile-section";
import { SOCIAL_FIELDS } from "@/components/organization/org-form/social-fields";
import {
  EVENT_TYPE_OPTIONS,
  LEVEL_OPTIONS,
  ORG_TYPE_OPTIONS,
  SPORT_OPTIONS,
  US_STATE_OPTIONS,
  labelOf,
} from "@/components/organization/org-form/form";
import PreviewCard from "@/components/organization/org-form/preview-card";
import { useOrganizationForm } from "@/components/organization/org-form/use-organization-form";
import { SECTIONS, SECTION_ORDER, type SectionKey } from "@/components/organization/profile/sections";
import { useSetup } from "@/context/setup";
import { getResumeStep, isSetupComplete } from "@/utils/fanhub/get-resume-step";
import { routes } from "@/utils/routes";

const formatPhone = (digits: string) =>
  /^\d{10}$/.test(digits) ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}` : digits;

// A social link as fans read it: "facebook.com/twinlakesacademy", without "https://www.".
const shortUrl = (url: string) => url.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");

// Small muted label over a branding value (redesign "Team logo", "Primary color", …).
const BRAND_LABEL = "text-sm leading-5 text-[#ffffff99] whitespace-nowrap";

// Organization Profile (redesign "9.1 Organization Profile"): the saved organization details, each section
// edited on its own page (9.2), beside the profile status and the Fan Hub preview. Replaces the Setup Wizard once
// first-time setup is done.
export default function ProfilePage() {
  const router = useRouter();
  const org = useOrganizationForm();
  const { form, logoUrl, savedSchool } = org;
  // Until the saved organisation loads, a loader; if it can't be read, the reason and a retry —
  // never the empty form. (A refresh after saving keeps the profile on screen.)
  const { isLoading, error, refreshSchool } = useSetup();
  const complete = isSetupComplete(savedSchool);

  const socials = SOCIAL_FIELDS.filter(({ field }) => form[field]);

  const content: Record<SectionKey, ReactNode> = {
    orgTeam: (
      <DetailRows
        rows={[
          { label: "Organization name", value: form.organizationName },
          { label: "Organization type", value: form.organizationType && labelOf(ORG_TYPE_OPTIONS, form.organizationType) },
          // Every type has these now (sign-up asks for them).
          { label: "Event type", value: form.eventType && labelOf(EVENT_TYPE_OPTIONS, form.eventType) },
          { label: "Team name", value: form.teamName },
          { label: "Short name", value: form.nickName },
        ]}
      />
    ),
    sportLevel: (
      <DetailRows
        rows={[
          { label: "Sport", value: form.sport && labelOf(SPORT_OPTIONS, form.sport) },
          { label: "Level", value: form.level && labelOf(LEVEL_OPTIONS, form.level) },
        ]}
      />
    ),
    location: (
      <DetailRows
        rows={[
          { label: "Street address", value: form.streetAddress },
          { label: "City", value: form.city },
          { label: "State", value: form.state && labelOf(US_STATE_OPTIONS, form.state) },
          { label: "ZIP code", value: form.zipCode },
          { label: "Conference / division", value: form.conference },
        ]}
      />
    ),
    description: (
      <p className="text-base leading-6 text-white whitespace-pre-line wrap-break-word">{form.description || "—"}</p>
    ),
    contact: (
      <DetailRows
        rows={[
          { label: "Contact name", value: form.contactName },
          { label: "Position", value: form.contactPosition },
          { label: "Phone", value: formatPhone(form.phone) },
          { label: "Email", value: form.email },
          { label: "Website", value: form.website },
        ]}
      />
    ),
    social: socials.length ? (
      <DetailRows
        rows={socials.map(({ field, label }) => ({
          label,
          value: (
            <a href={form[field]} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">
              {shortUrl(form[field])}
            </a>
          ),
        }))}
      />
    ) : (
      <p className="text-base leading-6 text-[#ffffff99]">No social links added.</p>
    ),
    // Figma "Brand row": the logo, then the three colours, 40px apart; two a row on phones.
    branding: (
      <div className="grid grid-cols-2 gap-x-4 sm:flex sm:flex-wrap items-start sm:gap-x-10 gap-y-6">
        <div className="flex flex-col gap-2">
          <span className={BRAND_LABEL}>Team logo</span>
          {logoUrl ? (
            <ProfileAvatar logoUrl={logoUrl} className="size-16" imageClassName="w-[46px] h-12 mt-1" />
          ) : (
            <span className="text-base leading-6 text-white">—</span>
          )}
        </div>
        {(
          [
            ["Primary color", form.primaryColor],
            ["Secondary color", form.secondaryColor],
            ["Accent color", form.accentColor],
          ] as const
        ).map(([label, color]) => (
          <div key={label} className="flex flex-col gap-2">
            <span className={BRAND_LABEL}>{label}</span>
            <span className="flex items-center gap-2 text-base leading-6 text-white whitespace-nowrap">
              <span className="size-6 shrink-0 rounded-[4px] border border-[#ffffff33]" style={{ background: color }} />
              {color.toUpperCase()}
            </span>
          </div>
        ))}
      </div>
    ),
  };

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Organization Profile"
        description="Manage your organization information. This is what fans see on your Fan Hub."
        actions={
          <Button
            variant="glass"
            label="View Public Page"
            onClick={() => toast("Coming soon.")}
            className="shrink-0 px-6"
          />
        }
      />

      {isLoading && !savedSchool ? (
        <Loader className="m-10" />
      ) : error && !savedSchool ? (
        <div className="flex flex-col items-start gap-6 rounded-xl border border-white/10 bg-white/5 p-6">
          <DetailEmpty title="Couldn't load your profile" message={error} />
          <Button variant="outline" label="Try again" onClick={() => void refreshSchool()} />
        </div>
      ) : (
        // Figma: the 736px form column and the 348px side column, 40px apart.
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_348px] gap-10 items-start">
          <div className="flex flex-col gap-10">
            {SECTION_ORDER.map((key) => (
              <ProfileSection key={key} title={SECTIONS[key].title} onEdit={() => router.push(routes.ui.profileEdit(SECTIONS[key].slug))}>
                {content[key]}
              </ProfileSection>
            ))}
          </div>

          <div className="flex flex-col gap-10 xl:sticky xl:top-0">
            {complete ? (
              <div className="rounded-[8px] p-4 sm:p-6 isolate bg-[#65c16214] flex items-start gap-2">
                <Image src="/icons/icon-shield-check-success.svg" alt="" width={40} height={40} className="shrink-0" />
                <div className="flex-1 min-w-0 flex flex-col gap-2 leading-6">
                  <span className="font-display font-extrabold text-[28px] leading-9 uppercase text-success">Profile complete</span>
                  <span className="text-base text-white">
                    Your organization profile is ready and shown to fans on your Fan Hub.
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-[8px] p-4 sm:p-6 isolate bg-[#ffffff14] flex flex-col items-start gap-4">
                <div className="flex flex-col gap-2 leading-6">
                  <span className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">Finish setting up</span>
                  <span className="text-base text-white">A few setup steps are still open before fans see your Fan Hub.</span>
                </div>
                <Button variant="cta" label="Continue setup" onClick={() => router.push(getResumeStep())} />
              </div>
            )}
            <PreviewCard form={form} logoUrl={logoUrl} title="Fan Hub preview" showDetails={false} className="p-4 sm:p-6" titleClassName="leading-9" sportClassName="font-normal leading-5" />
          </div>
        </div>
      )}

    </div>
  );
}
