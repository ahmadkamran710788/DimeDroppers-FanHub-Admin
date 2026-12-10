"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";
import Button from "@/components/common/button";
import CheckField from "@/components/common/check-field";
import Input from "@/components/common/input";
import Loader from "@/components/common/loader";
import LegalSections, { effectiveOn } from "@/components/common/legal-sections";
import LoadProblem from "@/components/sponsor/load-problem";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import HowItWorks from "@/components/sponsor/affiliate-program/how-it-works";
import { joinSchema } from "@/components/sponsor/affiliate-program/schema";
import { fieldErrorsOf } from "@/components/sponsor/affiliate-program/data";
import {
  ACTION_PRIMARY,
  INPUT,
  LABEL,
  PANEL,
  PANEL_TITLE,
} from "@/components/sponsor/affiliate-program/styles";
import type { MerchantLegalText, MerchantOverview } from "@/utils/types/affiliate-program";

const FIELDS = ["legalName", "website", "acceptAgreement"] as const;

// Before joining: how it works, the affiliate agreement and the business details. Joining is free and the program
// is active at once; the sponsor's main location is switched on (FANHUB_MERCHANT_PROGRAM_FRONTEND.md §3.3).
export default function JoinProgram() {
  const { overview, setOverview } = useAffiliateProgram();
  const [agreement, setAgreement] = useState<{ text?: MerchantLegalText; error?: string } | null>(null);
  const [loads, setLoads] = useState(0);
  const [legalName, setLegalName] = useState("");
  const [website, setWebsite] = useState("");
  const [accept, setAccept] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    sponsorRequest<MerchantLegalText>("GET", routes.api.merchantAgreement).then((r) => {
      if (!cancelled) setAgreement({ text: r.view, error: r.view ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [loads]);

  const reloadAgreement = () => {
    setAgreement(null);
    setLoads((n) => n + 1);
  };

  async function join() {
    const text = agreement?.text;
    if (!text) return;
    if (!(await validateAndSetErrors(joinSchema, { legalName, website, accept }, setErrors))) return;
    setSaving(true);
    const r = await sponsorRequest<MerchantOverview>("POST", routes.api.merchantJoin, {
      body: {
        legalName: legalName.trim(),
        website: website.trim() || null,
        agreementVersion: text.version,
        acceptAgreement: true,
      },
    });
    setSaving(false);
    if (r.view) {
      toast.success("Welcome to the Affiliate Program");
      setOverview(r.view);
      return;
    }
    const fields = fieldErrorsOf(r.errors, FIELDS);
    if (fields.acceptAgreement) fields.accept = fields.acceptAgreement;
    setErrors(fields);
    toast.error(r.message ?? "Couldn't join, please try again.");
    if (r.status === 409 && /agreement has changed/i.test(r.message ?? "")) {
      setAccept(false);
      reloadAgreement();
    }
  }

  const text = agreement?.text;
  return (
    <div className="flex flex-col gap-8">
      <HowItWorks />

      <section aria-label="Join the Affiliate Program" className={PANEL}>
        <div>
          <h3 className={PANEL_TITLE}>Join the Affiliate Program</h3>
          <p className="mt-1 text-[15px] text-[#bdbdbd]">
            {overview?.brand.name ? `${overview.brand.name} joins as a merchant. ` : ""}
            There is no subscription: you pay a commission only on card purchases your offers cover, plus any cashback
            you choose to give fans.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className={LABEL}>{text?.title ?? "Affiliate agreement"}</p>
          {text && (
            <p className="text-sm text-[#a8a8a8]">
              Version {text.version} · Effective {effectiveOn(text.effectiveDate)}
            </p>
          )}
          {!agreement ? (
            <Loader />
          ) : text ? (
            <LegalSections
              sections={text.sections}
              className="max-h-[360px] overflow-y-auto rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] p-4"
            />
          ) : (
            <LoadProblem message={`Couldn't load the agreement: ${agreement.error}`} onRetry={reloadAgreement} />
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Legal business name"
            name="affiliate-legal-name"
            value={legalName}
            onChange={(e) => {
              setLegalName(e.target.value);
              if (errors.legalName) setErrors((prev) => ({ ...prev, legalName: "" }));
            }}
            placeholder="e.g. Joe's Pizza LLC"
            autoComplete="organization"
            maxLength={200}
            required
            error={errors.legalName}
            variant="dark"
            labelClassName={LABEL}
            inputClassName={INPUT}
          />
          <Input
            label="Website"
            name="affiliate-website"
            value={website}
            onChange={(e) => {
              setWebsite(e.target.value);
              if (errors.website) setErrors((prev) => ({ ...prev, website: "" }));
            }}
            placeholder="https://"
            type="url"
            autoComplete="url"
            error={errors.website}
            variant="dark"
            labelClassName={LABEL}
            inputClassName={INPUT}
          />
        </div>

        <CheckField
          id="affiliate-join-accept"
          checked={accept}
          onChange={(checked) => {
            setAccept(checked);
            if (errors.accept) setErrors((prev) => ({ ...prev, accept: "" }));
          }}
          disabled={!text}
          label={`I accept the ${text?.title ?? "affiliate agreement"}`}
          error={errors.accept}
        />

        <Button
          label={saving ? "Joining…" : "Join the Affiliate Program"}
          onClick={join}
          disabled={!text || saving}
          className={cn(ACTION_PRIMARY, "self-start")}
        />
      </section>
    </div>
  );
}
