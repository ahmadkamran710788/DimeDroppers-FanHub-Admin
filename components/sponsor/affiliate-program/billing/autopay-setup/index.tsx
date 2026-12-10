"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import CheckField from "@/components/common/check-field";
import Loader from "@/components/common/loader";
import Modal from "@/components/common/modal";
import RadioCards from "@/components/common/radio-cards";
import LegalSections, { effectiveOn } from "@/components/common/legal-sections";
import { HINT, HINT_LINK } from "@/components/sponsor/styles";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { normalizeBilling } from "@/context/affiliate-program";
import { ACTION_OUTLINE, ACTION_PRIMARY, DARK_MODAL, LABEL } from "@/components/sponsor/affiliate-program/styles";
import type { AutopayMethod, MerchantBilling, MerchantLegalText } from "@/utils/types/affiliate-program";

interface AutopaySetupProps {
  billing: MerchantBilling;
  onClose: () => void;
  onSaved: (billing: MerchantBilling) => void;
  // The saved methods changed (404 on the picked one): load billing again.
  onStale: () => void;
}

// The fee rule as the billing doc states it (FANHUB_MERCHANT_BILLING_FRONTEND.md §1, "Payment processing fee").
export const FEE_LINE =
  "Bank account: a processing fee of 0.8% (max $5.00) is added to each invoice. Card: no fee.";

const methodHint = (method: AutopayMethod) =>
  !method.isUsable
    ? "Can't be used yet: verify it or pick another one"
    : method.type === "US_BANK_ACCOUNT"
      ? "Bank account · 0.8% processing fee, max $5.00"
      : "Card · no processing fee";

// Set up automatic payment (required), or change its method: pick a saved card or US bank account, read the
// autopay terms and agree (PUT /billing/autopay with the terms' version). Cards and bank accounts are added on
// Billing Info. Saving also charges any failed or unpaid invoice again with the method, which can lift a hold.
export default function AutopaySetup({ billing, onClose, onSaved, onStale }: AutopaySetupProps) {
  const methods = billing.eligibleMethods;
  const [methodId, setMethodId] = useState(
    () => (billing.autopay.method?.isUsable ? billing.autopay.method.id : methods.find((m) => m.isUsable)?.id) ?? ""
  );
  const [terms, setTerms] = useState<{ text?: MerchantLegalText; error?: string } | null>(null);
  const [loads, setLoads] = useState(0);
  const [agree, setAgree] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    sponsorRequest<MerchantLegalText>("GET", routes.api.merchantAutopayTerms).then((r) => {
      if (!cancelled) setTerms({ text: r.view, error: r.view ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [loads]);

  async function save() {
    const text = terms?.text;
    if (!text || !methodId || !agree) return;
    setSaving(true);
    const r = await sponsorRequest<MerchantBilling>("PUT", routes.api.merchantAutopay, {
      body: { paymentMethodId: methodId, termsVersion: text.version },
    });
    setSaving(false);
    if (r.view) {
      const next = normalizeBilling(r.view);
      // Saving charges every invoice that blocks the merchant again with the new method (§2.3).
      if (billing.hold.active && !next.hold.active) toast.success("Automatic payment saved. Your offers are live again");
      else toast.success("Automatic payment saved");
      if (next.hold.active) toast.error(`Your offers are still paused: ${next.hold.message ?? "a commission payment is unpaid"}`);
      onSaved(next);
      return;
    }
    toast.error(r.message ?? "Couldn't save automatic payment, please try again.");
    if (r.status === 409) {
      // The terms changed: read the new ones and agree again.
      setAgree(false);
      setTerms(null);
      setLoads((n) => n + 1);
    } else if (r.status === 404) onStale();
  }

  const text = terms?.text;
  return (
    <Modal isOpen onClose={onClose} className={DARK_MODAL}>
      <div>
        <h2 className="font-display font-black uppercase text-[26px] leading-tight">Automatic payment</h2>
        <p className="mt-1 text-[15px] text-[#d4d4d4]">
          Your commission is charged to this method as soon as it reaches $100, or at month end, and the cashback
          your offers give fans is charged purchase by purchase. Any failed or unpaid invoice is charged again with it
          right away.
        </p>
      </div>

      <div className="min-h-0 overflow-y-auto pr-1 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p id="autopay-method" className={LABEL}>
            Pay with
          </p>
          {methods.length === 0 ? (
            <p className={HINT}>
              No saved card or US bank account. Add one on{" "}
              <Link href={routes.ui.sponsor.billingInfo} className={HINT_LINK}>
                Billing Info
              </Link>
              .
            </p>
          ) : (
            <RadioCards
              options={methods.map((m) => ({
                value: m.id,
                label: m.label,
                description: methodHint(m),
                disabled: !m.isUsable,
              }))}
              value={methodId}
              onChange={setMethodId}
              labelledBy="autopay-method"
              className="sm:grid-flow-row sm:grid-cols-2"
            />
          )}
          <p className={HINT}>
            {FEE_LINE} Cash App and Link can&apos;t be used.{" "}
            <Link href={routes.ui.sponsor.billingInfo} className={HINT_LINK}>
              Add a method
            </Link>
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className={LABEL}>{text?.title ?? "Automatic payment terms"}</p>
          {text && (
            <p className="text-sm text-[#a8a8a8]">
              Version {text.version} · Effective {effectiveOn(text.effectiveDate)}
            </p>
          )}
          {!terms ? (
            <Loader />
          ) : text ? (
            <LegalSections
              sections={text.sections}
              className="max-h-[260px] overflow-y-auto rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] p-4"
            />
          ) : (
            <p className="text-[15px] text-[#f0c36a]">Couldn&apos;t load the terms: {terms.error}</p>
          )}
        </div>
      </div>

      <CheckField
        id="autopay-agree"
        checked={agree}
        onChange={setAgree}
        disabled={!text || saving}
        label="I agree to the automatic payment terms and authorize these charges"
      />
      <div className="flex flex-wrap justify-end gap-2">
        <Button label="Cancel" onClick={onClose} disabled={saving} className={ACTION_OUTLINE} />
        <Button
          label={saving ? "Saving…" : "I agree"}
          onClick={save}
          disabled={!text || !methodId || !agree || saving}
          className={cn(ACTION_PRIMARY)}
        />
      </div>
    </Modal>
  );
}
