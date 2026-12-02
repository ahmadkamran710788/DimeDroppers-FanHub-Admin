"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, ChevronLeft, BriefcaseBusiness, School } from "lucide-react";

import Input from "@/components/common/input";
import Select from "@/components/common/select";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import { AUTH_LINK } from "@/components/auth/auth-card";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";
import { claimDetailsSchema } from "../schema";
import {
  getTitles,
  getDistrictOrganizations,
  submitClaim,
  type ClaimEntity,
  type ClaimKind,
  type ClaimTitle,
} from "../data";

interface EmailStepProps {
  // Which kind is being claimed — decides the submit body (ORGANIZATION vs DISTRICT).
  kind: ClaimKind;
  entity: ClaimEntity;
  // Back to step 1 (the organization / district list).
  onBack: () => void;
}

const LABEL = "text-white font-medium";
const FIELD = "bg-[#eef2fb] border-[#d6deef] rounded-[10px]";

// Step 2 — the picked organization / district is shown; the user picks their title (loaded from the API),
// enters their email and submits. The claim's `type` matches the kind.
export default function EmailStep({ kind, entity, onBack }: EmailStepProps) {
  const router = useRouter();
  const isDistrict = kind === "district";

  const [title, setTitle] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  // Set alongside submitError when the email already has an account — the banner then offers a sign-in link.
  const [showSignIn, setShowSignIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Title options come from the API (not hard-coded), so a backend change reaches the site without a release.
  const [titles, setTitles] = useState<ClaimTitle[]>([]);
  const [titlesLoading, setTitlesLoading] = useState(true);
  const [titlesError, setTitlesError] = useState(false);

  // District claim only: the schools inside the picked district, shown read-only beside the form.
  const [orgs, setOrgs] = useState<ClaimEntity[]>([]);
  const [orgsLoading, setOrgsLoading] = useState(isDistrict);
  const [orgsError, setOrgsError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    getTitles(controller.signal)
      .then((results) => {
        setTitles(results);
        setTitlesLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setTitlesError(true);
        setTitlesLoading(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isDistrict) return;
    const controller = new AbortController();

    getDistrictOrganizations(entity.id, controller.signal)
      .then((results) => {
        setOrgs(results);
        setOrgsLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setOrgsError(true);
        setOrgsLoading(false);
      });

    return () => controller.abort();
  }, [isDistrict, entity.id]);

  const titlePlaceholder = titlesLoading
    ? "Loading titles…"
    : titlesError
      ? "Couldn't load titles"
      : "Select your title";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setShowSignIn(false);
    if (!(await validateAndSetErrors(claimDetailsSchema, { title, email }, setErrors))) return;

    setIsSubmitting(true);
    try {
      const res = await submitClaim({ kind, entityId: entity.id, title, email });
      const message = res.message;

      // A request already waiting for review is a done deal — show the same confirmation screen as a 201.
      if (res.ok || /already waiting for review/i.test(message)) {
        router.push(routes.ui.fanhubClaimSuccess);
        return;
      }

      // Route the backend's message to where it belongs (see the error table in the integration doc).
      if (res.status === 400 && /email/i.test(message)) {
        setErrors((prev) => ({ ...prev, email: message }));
      } else if (res.status === 400 && /title/i.test(message)) {
        setErrors((prev) => ({ ...prev, title: message }));
      } else if (/not found/i.test(message) || /is required/i.test(message)) {
        // The picked row is gone, or nothing was picked — send the visitor back to the search.
        setSubmitError(message);
        onBack();
      } else {
        // Everything else (already claimed, account exists, too many requests, rate limit, key) as a banner.
        setSubmitError(message);
        if (/account with this email already exists/i.test(message)) setShowSignIn(true);
      }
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

      {/* A district claim lays the form and the district info side by side; an org claim is a single column. */}
      <div className={cn(isDistrict && "grid gap-6 lg:grid-cols-2 lg:items-start")}>
        {/* Left — the chosen entity and the claim form. */}
        <div className="flex flex-col gap-[22px]">
          {/* The organization / district chosen in step 1. */}
          <div className="rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-white/45">Claiming</p>
            <p className="mt-1 text-base font-semibold text-white">{entity.name}</p>
            {entity.location && <p className="text-sm text-white/55">{entity.location}</p>}
          </div>

          {submitError && (
            <div className="rounded-[10px] border border-error/40 bg-error/10 px-4 py-3 text-sm text-error">
              <p>{submitError}</p>
              {showSignIn && (
                <Link href={routes.ui.signIn} className={cn(AUTH_LINK, "mt-1 inline-block")}>
                  Sign in instead
                </Link>
              )}
            </div>
          )}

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
              options={titles.map((t) => ({ label: t.label, value: t.code }))}
              placeholder={titlePlaceholder}
              disabled={titlesLoading || titlesError}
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

        {/* Right (district only) — read-only list of the organizations inside the district (view, no action). */}
        {isDistrict && (
          <aside className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-white/45">
              <School className="h-4 w-4" />
              Schools in this district
              {typeof entity.schoolCount === "number" && (
                <span className="text-white/35">({entity.schoolCount})</span>
              )}
            </p>
            {orgsLoading ? (
              <Loader />
            ) : orgsError ? (
              <p className="rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-sm text-white/55">
                Couldn&apos;t load this district&apos;s schools.
              </p>
            ) : orgs.length === 0 ? (
              <p className="rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-sm text-white/55">
                No schools found for this district.
              </p>
            ) : (
              <ul className="flex max-h-[360px] flex-col gap-2 overflow-y-auto lg:max-h-[420px]">
                {orgs.map((org) => (
                  <li
                    key={org.id}
                    className="flex items-center justify-between gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{org.name}</p>
                      {org.location && <p className="truncate text-xs text-white/55">{org.location}</p>}
                    </div>
                    {org.isClaimed && (
                      <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-white/55">
                        Claimed
                      </span>
                    )}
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
