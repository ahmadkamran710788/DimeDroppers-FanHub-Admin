"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, ChevronLeft, BriefcaseBusiness, School } from "lucide-react";

import Input from "@/components/common/input";
import Select from "@/components/common/select";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";
import { claimDetailsSchema } from "../schema";
import {
  submitOrganizationClaim,
  submitDistrictClaim,
  getDistrictSchools,
  type ClaimEntity,
  type ClaimKind,
  type DistrictSchool,
} from "../data";

interface EmailStepProps {
  // Which kind is being claimed — decides which claim endpoint the submit hits.
  kind: ClaimKind;
  entity: ClaimEntity;
  // Back to step 1 (the organization / district list).
  onBack: () => void;
}

const LABEL = "text-white font-medium";
const FIELD = "bg-[#eef2fb] border-[#d6deef] rounded-[10px]";

// The claimer's role at the organization. `value` is sent to the backend; `label` is shown.
const TITLE_OPTIONS = [
  { label: "Founder", value: "Founder" },
  { label: "Co-Founder", value: "Co-Founder" },
  { label: "CEO", value: "CEO" },
  { label: "President", value: "President" },
  { label: "Owner", value: "Owner" },
  { label: "Executive Director", value: "Executive Director" },
  { label: "Director", value: "Director" },
  { label: "Principal", value: "Principal" },
  { label: "Athletic Director", value: "Athletic Director" },
  { label: "Coach", value: "Coach" },
  { label: "Administrator", value: "Administrator" },
];

// Step 2 — the picked organization / district is shown at the top; the user picks their title, enters their
// email and submits. The claim goes to the endpoint for its kind.
export default function EmailStep({ kind, entity, onBack }: EmailStepProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // When claiming a district, load the schools it covers (read-only, for context only).
  const isDistrict = kind === "district";
  const [schools, setSchools] = useState<DistrictSchool[]>([]);
  const [schoolsLoading, setSchoolsLoading] = useState(isDistrict);

  useEffect(() => {
    if (!isDistrict) return;
    const controller = new AbortController();

    getDistrictSchools(entity.id, controller.signal)
      .then((results) => {
        setSchools(results);
        setSchoolsLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setSchools([]);
        setSchoolsLoading(false);
      });

    return () => controller.abort();
  }, [isDistrict, entity.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!(await validateAndSetErrors(claimDetailsSchema, { title, email }, setErrors))) return;

    setIsSubmitting(true);
    try {
      // Each kind has its own claim call; the backend response decides success vs failure.
      const submit = kind === "district" ? submitDistrictClaim : submitOrganizationClaim;
      const ok = await submit({ entityId: entity.id, title, email });
      router.push(ok ? routes.ui.fanhubClaimSuccess : routes.ui.fanhubClaimFailure);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-2">
        <Button
          variant="text"
          size="sm"
          label="Back"
          icon={<ChevronLeft className="h-4 w-4" />}
          onClick={onBack}
          className="w-fit gap-1 px-0 text-white/60 hover:text-white"
        />
        <p className="text-sm font-medium text-white/50">Step 2 of 2</p>
        <h1 className="font-display font-black text-[40px] uppercase leading-none text-white">Your email</h1>
        <p className="text-[#a1a1aa]">Enter your email to finish claiming this {kind}.</p>
      </div>

      {/* District claim lays the form and the school list side by side; an org claim is a single column. */}
      <div className={cn(isDistrict && "grid gap-6 lg:grid-cols-2 lg:items-start")}>
        {/* Left — the chosen entity and the claim form. */}
        <div className="flex flex-col gap-[22px]">
          {/* The organization / district chosen in step 1. */}
          <div className="rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-white/45">Claiming</p>
            <p className="mt-1 text-base font-semibold text-white">{entity.name}</p>
            <p className="text-sm text-white/55">{entity.location}</p>
          </div>

          {/* noValidate: the errors show under the field (the design's), not as the browser's bubbles. */}
          <form onSubmit={handleSubmit} noValidate suppressHydrationWarning className="flex flex-col gap-[22px]">
            <Select
              label="Title"
              name="title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
              }}
              options={TITLE_OPTIONS}
              placeholder="Select your title"
              icon={<BriefcaseBusiness className="h-5 w-5" />}
              error={errors.title}
              labelClassName={LABEL}
              selectClassName={FIELD}
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              placeholder="you@organization.com"
              autoComplete="email"
              icon={<Mail className="h-5 w-5" />}
              error={errors.email}
              labelClassName={LABEL}
              inputClassName={FIELD}
            />

            <Button
              type="submit"
              variant="cta"
              fullWidth
              disabled={isSubmitting}
              label={isSubmitting ? "Submitting…" : "Submit"}
              className="h-[50px] rounded-[10px] text-[17px]"
            />
          </form>
        </div>

        {/* Right (district only) — read-only list of the schools this district covers (view, no action). */}
        {isDistrict && (
          <aside className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-white/45">
              <School className="h-4 w-4" />
              Schools in this district
            </p>
            {schoolsLoading ? (
              <Loader />
            ) : schools.length === 0 ? (
              <p className="rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-sm text-white/55">
                No schools found for this district.
              </p>
            ) : (
              <ul className="flex max-h-[360px] flex-col gap-2 overflow-y-auto lg:max-h-[420px]">
                {schools.map((s) => (
                  <li key={s.id} className="rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-3">
                    <p className="truncate text-sm font-semibold text-white">{s.name}</p>
                    {s.location && <p className="truncate text-xs text-white/55">{s.location}</p>}
                  </li>
                ))}
              </ul>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
