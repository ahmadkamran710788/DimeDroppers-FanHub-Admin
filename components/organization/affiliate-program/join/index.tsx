"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import CheckField from "@/components/common/check-field";
import Loader from "@/components/common/loader";
import MultiSelect from "@/components/common/multi-select";
import RadioCards from "@/components/common/radio-cards";
import LegalSections, { effectiveOn } from "@/components/common/legal-sections";
import LoadProblem from "@/components/sponsor/load-problem";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { toOptions } from "@/utils/helper";
import SplitCard from "@/components/organization/affiliate-program/split-card";
import { APPROVAL_OPTIONS } from "@/components/organization/affiliate-program/data";
import { DISCLOSURE, fieldErrorsOf } from "@/components/sponsor/affiliate-program/data";
import {
  ACTION_PRIMARY,
  LABEL,
  PANEL,
  PANEL_TITLE,
  SELECT,
} from "@/components/sponsor/affiliate-program/styles";
import type { OrgApprovalMode, OrgMerchantOverview, OrgMerchantTerms } from "@/utils/types/affiliate-program";

interface OrgJoinProps {
  overview: OrgMerchantOverview;
  onJoined: (overview: OrgMerchantOverview) => void;
}

// Before taking part: the terms with the split, how merchants are accepted and the business categories to keep
// out. Taking part starts at once (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.4).
export default function OrgJoin({ overview, onJoined }: OrgJoinProps) {
  const [terms, setTerms] = useState<{ text?: OrgMerchantTerms; error?: string } | null>(null);
  const [loads, setLoads] = useState(0);
  const [approvalMode, setApprovalMode] = useState<OrgApprovalMode>("AUTO_ACCEPT");
  const [blocked, setBlocked] = useState<string[]>([]);
  const [accept, setAccept] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    sponsorRequest<OrgMerchantTerms>("GET", routes.api.orgMerchantTerms).then((r) => {
      if (!cancelled) setTerms({ text: r.view, error: r.view ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [loads]);

  const reloadTerms = () => {
    setAccept(false);
    setTerms(null);
    setLoads((n) => n + 1);
  };

  async function join() {
    const text = terms?.text;
    if (!text) return;
    if (!accept) {
      setErrors({ acceptTerms: "Accept the terms to take part" });
      return;
    }
    setSaving(true);
    const r = await sponsorRequest<OrgMerchantOverview>("POST", routes.api.orgMerchantJoin, {
      body: {
        termsVersion: text.version,
        splitRuleVersion: text.split.ruleVersion,
        acceptTerms: true,
        approvalMode,
        blockedCategories: blocked,
      },
    });
    setSaving(false);
    if (r.view) {
      toast.success("Your organization now takes part in the Affiliate Program");
      onJoined(r.view);
      return;
    }
    setErrors(fieldErrorsOf(r.errors, ["acceptTerms", "blockedCategories", "approvalMode"]));
    toast.error(r.message ?? "Couldn't join, please try again.");
    if (r.status === 409 && /terms have changed/i.test(r.message ?? "")) reloadTerms();
  }

  const text = terms?.text;
  return (
    <section aria-label="Take part in the Affiliate Program" className={PANEL}>
      <div>
        <h3 className={PANEL_TITLE}>Take part in the Affiliate Program</h3>
        <p className="mt-1 text-[15px] text-[#bdbdbd]">
          Local merchants publish offers for your fans. Fans scan the store&apos;s QR code and upload their receipt,
          and the merchant pays a commission on the receipts it approves. {DISCLOSURE}
        </p>
      </div>

      {!terms ? (
        <Loader />
      ) : !text ? (
        <LoadProblem message={`Couldn't load the terms: ${terms.error}`} onRetry={reloadTerms} />
      ) : (
        <>
          <SplitCard split={text.split} />
          <div className="flex flex-col gap-2">
            <p className={LABEL}>{text.title}</p>
            <p className="text-sm text-[#a8a8a8]">
              Version {text.version} · Effective {effectiveOn(text.effectiveDate)}
            </p>
            <LegalSections
              sections={text.sections}
              className="max-h-[360px] overflow-y-auto rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] p-4"
            />
          </div>
        </>
      )}

      <div className="flex flex-col gap-2">
        <p id="org-affiliate-approval" className={LABEL}>
          How merchants join you
        </p>
        <RadioCards
          options={APPROVAL_OPTIONS}
          value={approvalMode}
          onChange={setApprovalMode}
          labelledBy="org-affiliate-approval"
        />
        <p className="text-sm text-[#a8a8a8]">
          A request waits {overview.rules.approvalWindowDays} days for your answer. A declined merchant can ask again
          after {overview.rules.reapplyAfterDeclineDays} days.
        </p>
      </div>

      <MultiSelect
        label="Business categories to keep out"
        labelHint="optional"
        name="org-affiliate-blocked"
        value={blocked}
        onChange={(value) => setBlocked(Array.isArray(value) ? value : [])}
        options={toOptions(overview.categories)}
        placeholder="No categories blocked"
        searchPlaceholder="Search categories"
        error={errors.blockedCategories}
        variant="dark"
        className="max-w-[520px]"
        labelClassName={LABEL}
        selectClassName={SELECT}
      />

      <CheckField
        id="org-affiliate-join-accept"
        checked={accept}
        onChange={(checked) => {
          setAccept(checked);
          if (errors.acceptTerms) setErrors((prev) => ({ ...prev, acceptTerms: "" }));
        }}
        disabled={!text}
        label={`I accept the ${text?.title ?? "terms"} and the split above for my organization`}
        error={errors.acceptTerms}
      />

      <Button
        label={saving ? "Joining…" : "Take part"}
        onClick={join}
        disabled={!text || saving}
        className={cn(ACTION_PRIMARY, "self-start")}
      />
    </section>
  );
}
