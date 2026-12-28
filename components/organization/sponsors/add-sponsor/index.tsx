"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import BackLink from "@/components/common/back-link";
import FileUpload from "@/components/common/file-upload";
import Input from "@/components/common/input";
import PageHeading from "@/components/common/page-heading";
import PhoneInput from "@/components/common/phone-input";
import SectionCard from "@/components/common/section-card";
import Select from "@/components/common/select";
import WizardFooter from "@/components/common/wizard-footer";
import { addSponsorSchema, COUNTRY_OPTIONS, INDUSTRY_OPTIONS } from "@/components/organization/sponsors/add-sponsor/schema";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";

const INITIAL_FORM = {
  name: "",
  industry: "",
  address1: "",
  address2: "",
  country: "United States",
  city: "",
  state: "",
  zip: "",
  contactName: "",
  jobTitle: "",
  email: "",
  phone: "",
  website: "",
};
type Form = typeof INITIAL_FORM;

// Figma's field label (Inter Medium 16/24 white) and placeholder (navy at 50%).
const LABEL = "text-white leading-6";
const PLACEHOLDER = "placeholder:text-[#0b1c2d80]";

// Add sponsor (Figma 16.5 / 16.5b): the sponsor's company, logo, address and contact, for the Dime Sponsor AI Agent.
// The backend has no endpoint to create a sponsor yet, so Save Sponsor checks the form and says it's coming soon;
// the logo is only previewed here.
export default function AddSponsorPage() {
  const router = useRouter();
  const [form, setForm] = useState<Form>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (key: keyof Form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSave = async () => {
    if (!(await validateAndSetErrors(addSponsorSchema, form, setErrors))) return;
    // No sponsors endpoint yet: wire the create call here once the backend exposes it.
    toast("Saving sponsors is coming soon.");
  };

  const field = (key: keyof Form, label: string, placeholder: string, required = false) => (
    <Input
      label={label}
      name={key}
      value={form[key]}
      onChange={(e) => update(key, e.target.value)}
      placeholder={placeholder}
      required={required}
      error={errors[key]}
      labelClassName={LABEL}
      inputClassName={PLACEHOLDER}
    />
  );

  return (
    // 80px under the content for the fixed bottom bar, after the page's own 40px.
    <div className="flex flex-col gap-10 pb-20">
      <BackLink href={routes.ui.sponsors} label="Back to Sponsors" />

      <PageHeading
        title="Add sponsor"
        description="Provide basic information so the Dime Sponsor AI Agent can build a complete sponsor profile."
        descriptionClassName="max-w-none"
      />

      {/* Figma's 736px form column, 40px gap and 348px side card come to 1124px: 4px past the page's 1120, into its
          right padding. Kept as drawn, so the logo helper fits on one line; the form column narrows on smaller screens. */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,736px)_348px] lg:-mr-1 gap-10 items-start">
        <div className="flex flex-col gap-10 min-w-0">
          <SectionCard title="Sponsor information" relaxed>
            {field("name", "Sponsor / company name", "e.g. Bayou Subs", true)}
            <Select
              label="Business type / industry"
              name="industry"
              value={form.industry}
              onChange={(e) => update("industry", e.target.value)}
              options={INDUSTRY_OPTIONS}
              placeholder="Please select"
              required
              error={errors.industry}
              labelClassName={LABEL}
            />
            <FileUpload
              label="Sponsor logo"
              helperText="Fans see it next to your school logo on banners. PNG or SVG with a transparent background works best."
              accept=".png,.svg"
              prompt="Drag & Drop the sponsor logo here."
              relaxed
              landscape
              helperWithFile
              // Figma 1511:29926: as wide as its label, 24px each side.
              chooseButtonClassName="w-auto px-6"
              onFile={() => undefined}
            />
          </SectionCard>

          <SectionCard title="Address" relaxed>
            {field("address1", "Address 1", "e.g. 120 River Road")}
            {field("address2", "Address 2", "e.g. Suite 4")}
            <Select
              label="Country"
              name="country"
              value={form.country}
              onChange={(e) => update("country", e.target.value)}
              options={COUNTRY_OPTIONS}
              error={errors.country}
              labelClassName={LABEL}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {field("city", "City", "e.g. Jacksonville")}
              {field("state", "State", "e.g. FL")}
              {field("zip", "ZIP", "e.g. 32256")}
            </div>
          </SectionCard>

          <SectionCard title="Contact information" relaxed>
            {field("contactName", "Primary contact name", "e.g. Dana Ellis")}
            {field("jobTitle", "Job title", "e.g. Marketing Manager")}
            {field("email", "Email address", "e.g. dana@bayousubs.com")}
            <PhoneInput
              label="Phone number"
              name="phone"
              value={form.phone}
              onValueChange={(v) => update("phone", v)}
              placeholder="e.g. (555) 123-4567"
              error={errors.phone}
              labelClassName={LABEL}
              inputClassName={PLACEHOLDER}
            />
            {field("website", "Website (optional)", "e.g. https://www.bayousubs.com")}
          </SectionCard>
        </div>

        <SectionCard>
          <div className="flex items-start gap-2 text-white">
            <Image src="/icons/icon-info.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase">What happens next?</h3>
              {/* 1px in from the right: Figma draws Inter a fraction wider than the browser and breaks this paragraph
                  before "the" on its 2nd line (6 lines, the 236px card); without it the browser fits "the" (5 lines). */}
              <p className="text-base leading-6 pr-px">
                The Dime Sponsor AI Agent will use this information to research the company, build a detailed profile,
                and identify the best sponsorship opportunities for your school.
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <WizardFooter
        onBack={() => router.push(routes.ui.sponsors)}
        backLabel="Cancel"
        backClassName="px-6"
        primaryLabel="Save Sponsor"
        onPrimary={handleSave}
      />
    </div>
  );
}
