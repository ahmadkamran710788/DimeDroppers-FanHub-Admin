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
import { useAffiliateProgram } from "@/context/affiliate-program";
import { ACTION_OUTLINE, ACTION_PRIMARY, DARK_MODAL } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantLegalText, MerchantOverview } from "@/utils/types/affiliate-program";

interface AgreementDialogProps {
  // "accept": the agreement changed since the sponsor accepted it; the dialog can't be closed until they accept
  // the new version (FANHUB_MERCHANT_PROGRAM_FRONTEND.md §2). "view": read it from Overview.
  mode: "accept" | "view";
  isOpen: boolean;
  onClose?: () => void;
}

// The affiliate agreement's full text, to read or to accept again after it changed.
export default function AgreementDialog({ mode, isOpen, onClose }: AgreementDialogProps) {
  const { setOverview, reload } = useAffiliateProgram();
  const [agreement, setAgreement] = useState<{ text?: MerchantLegalText; error?: string } | null>(null);
  const [loads, setLoads] = useState(0);
  const [accept, setAccept] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    sponsorRequest<MerchantLegalText>("GET", routes.api.merchantAgreement).then((r) => {
      if (!cancelled) setAgreement({ text: r.view, error: r.view ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, loads]);

  async function acceptNew() {
    if (!agreement?.text || !accept) return;
    setSaving(true);
    const r = await sponsorRequest<MerchantOverview>("POST", routes.api.merchantAgreementAccept, {
      body: { agreementVersion: agreement.text.version, acceptAgreement: true },
    });
    setSaving(false);
    if (r.view) {
      setOverview(r.view);
      toast.success("Agreement accepted");
      return;
    }
    toast.error(r.message ?? "Couldn't accept the agreement, please try again.");
    // 409: the text changed again (read the new one), or this version was already accepted (refresh the page).
    if (r.status === 409) {
      if (/already accepted/i.test(r.message ?? "")) reload();
      else {
        setAccept(false);
        setAgreement(null);
        setLoads((n) => n + 1);
      }
    }
  }

  const text = agreement?.text;
  return (
    <Modal isOpen={isOpen} onClose={() => mode === "view" && onClose?.()} className={DARK_MODAL}>
      <div>
        {mode === "accept" && (
          <p className="text-xs font-bold tracking-[1px] text-[#ffc999] mb-1">AGREEMENT UPDATED</p>
        )}
        <h2 className="font-display font-black uppercase text-[26px] leading-tight">
          {text?.title ?? "Affiliate agreement"}
        </h2>
        {text && (
          <p className="text-sm text-[#a8a8a8] mt-1">
            Version {text.version} · Effective {effectiveOn(text.effectiveDate)}
          </p>
        )}
        {mode === "accept" && (
          <p className="mt-3 text-[15px] text-[#d4d4d4]">
            The agreement changed since you accepted it. Read the new version and accept it to keep using the
            Affiliate Program.
          </p>
        )}
      </div>

      {!agreement ? (
        <Loader />
      ) : text ? (
        <LegalSections sections={text.sections} className="min-h-0 overflow-y-auto pr-1" />
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-[15px] text-[#f0c36a]">Couldn&apos;t load the agreement: {agreement.error}</p>
          <Button
            label="Retry"
            onClick={() => {
              setAgreement(null);
              setLoads((n) => n + 1);
            }}
            className={cn(ACTION_OUTLINE, "self-start")}
          />
        </div>
      )}

      {mode === "accept" ? (
        <div className="flex flex-col gap-4">
          <CheckField
            id="affiliate-agreement-accept"
            checked={accept}
            onChange={setAccept}
            disabled={!text || saving}
            label="I have read and accept the updated agreement"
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
