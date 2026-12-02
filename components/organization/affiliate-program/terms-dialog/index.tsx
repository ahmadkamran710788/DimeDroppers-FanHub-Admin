"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import CheckField from "@/components/common/check-field";
import Loader from "@/components/common/loader";
import Modal from "@/components/common/modal";
import LegalSections, { effectiveOn } from "@/components/common/legal-sections";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import SplitCard from "@/components/organization/affiliate-program/split-card";
import { ACTION_OUTLINE, ACTION_PRIMARY, DARK_MODAL } from "@/components/sponsor/affiliate-program/styles";
import type { OrgMerchantOverview, OrgMerchantTerms } from "@/utils/types/affiliate-program";

interface TermsDialogProps {
  // "accept": the terms or the split changed since the organization accepted; it can't be closed until the new
  // version is accepted. "view": read them from Settings.
  mode: "accept" | "view";
  isOpen: boolean;
  onClose?: () => void;
  // The overview the accept call answers.
  onAccepted?: (overview: OrgMerchantOverview) => void;
  // The overview is out of date (e.g. this version was already accepted in another tab).
  onStale?: () => void;
}

// The Affiliate Program terms for organizations, with the split, to read or to accept again.
export default function TermsDialog({ mode, isOpen, onClose, onAccepted, onStale }: TermsDialogProps) {
  const [terms, setTerms] = useState<{ text?: OrgMerchantTerms; error?: string } | null>(null);
  const [loads, setLoads] = useState(0);
  const [accept, setAccept] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    sponsorRequest<OrgMerchantTerms>("GET", routes.api.orgMerchantTerms).then((r) => {
      if (!cancelled) setTerms({ text: r.view, error: r.view ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, loads]);

  const reloadTerms = () => {
    setAccept(false);
    setTerms(null);
    setLoads((n) => n + 1);
  };

  async function acceptNew() {
    const text = terms?.text;
    if (!text || !accept) return;
    setSaving(true);
    const r = await sponsorRequest<OrgMerchantOverview>("POST", routes.api.orgMerchantTermsAccept, {
      body: { termsVersion: text.version, splitRuleVersion: text.split.ruleVersion, acceptTerms: true },
    });
    setSaving(false);
    if (r.view) {
      toast.success("Terms accepted");
      onAccepted?.(r.view);
      return;
    }
    toast.error(r.message ?? "Couldn't accept the terms, please try again.");
    if (r.status === 409 && /already accepted/i.test(r.message ?? "")) onStale?.();
    else if (r.status === 409) reloadTerms();
  }

  const text = terms?.text;
  return (
    <Modal isOpen={isOpen} onClose={() => mode === "view" && onClose?.()} className={DARK_MODAL}>
      <div>
        {mode === "accept" && <p className="text-xs font-bold tracking-[1px] text-[#ffc999] mb-1">TERMS UPDATED</p>}
        <h2 className="font-display font-black uppercase text-[26px] leading-tight">
          {text?.title ?? "Affiliate Program terms"}
        </h2>
        {text && (
          <p className="text-sm text-[#a8a8a8] mt-1">
            Version {text.version} · Effective {effectiveOn(text.effectiveDate)}
          </p>
        )}
        {mode === "accept" && (
          <p className="mt-3 text-[15px] text-[#d4d4d4]">
            The terms changed since your organization accepted them. Until you accept the new version, your current
            share keeps applying and you can&apos;t resume a pause.
          </p>
        )}
      </div>

      {!terms ? (
        <Loader />
      ) : text ? (
        <div className="min-h-0 overflow-y-auto pr-1 flex flex-col gap-5">
          <SplitCard split={text.split} />
          <LegalSections sections={text.sections} />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-[15px] text-[#f0c36a]">Couldn&apos;t load the terms: {terms.error}</p>
          <Button label="Retry" onClick={reloadTerms} className={cn(ACTION_OUTLINE, "self-start")} />
        </div>
      )}

      {mode === "accept" ? (
        <div className="flex flex-col gap-4">
          <CheckField
            id="org-affiliate-terms-accept"
            checked={accept}
            onChange={setAccept}
            disabled={!text || saving}
            label="I have read and accept the updated terms and split for my organization"
          />
          <Button
            label={saving ? "Accepting…" : "Accept and continue"}
            onClick={acceptNew}
            disabled={!text || !accept || saving}
            className={cn(ACTION_PRIMARY, "self-end")}
          />
        </div>
      ) : (
        <Button label="Close" onClick={() => onClose?.()} className={cn(ACTION_OUTLINE, "self-end")} />
      )}
    </Modal>
  );
}
