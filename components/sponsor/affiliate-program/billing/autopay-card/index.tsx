"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { routes } from "@/utils/routes";
import { formatInstantDate } from "@/utils/helper";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import AutopaySetup, { FEE_LINE } from "@/components/sponsor/affiliate-program/billing/autopay-setup";
import {
  ACTION_DANGER,
  ACTION_OUTLINE,
  ACTION_PRIMARY,
  PANEL,
  PANEL_TITLE,
} from "@/components/sponsor/affiliate-program/styles";
import type { MerchantBilling } from "@/utils/types/affiliate-program";

interface AutopayCardProps {
  billing: MerchantBilling;
  onChanged: (billing: MerchantBilling) => void;
  onStale: () => void;
}

// Automatic payment: on with its method (Change, Turn off), or off (invoices are emailed with a payment link).
// When the terms changed, autopay is paused until they're accepted again (FANHUB_MERCHANT_BILLING_FRONTEND.md §2).
export default function AutopayCard({ billing, onChanged, onStale }: AutopayCardProps) {
  const { autopay } = billing;
  const [setting, setSetting] = useState(false);
  const [turningOff, setTurningOff] = useState(false);

  async function turnOff() {
    const r = await sponsorRequest<MerchantBilling>("DELETE", routes.api.merchantAutopay);
    if (!r.view) {
      toast.error(r.message ?? "Couldn't turn off automatic payment, please try again.");
      return false;
    }
    toast.success("Automatic payment turned off");
    onChanged(r.view);
    return true;
  }

  return (
    <section aria-label="Automatic payment" className={PANEL}>
      <div className="flex flex-wrap items-center gap-3">
        <h3 className={PANEL_TITLE}>Automatic payment</h3>
        <StatusBadge label={autopay.enabled ? "On" : "Off"} tone={autopay.enabled ? "green" : "grey"} className="text-sm" />
      </div>

      {autopay.needsNewConsent && (
        <div role="alert" className="rounded-[12px] border border-[#5a3a12] bg-[#2a1d0c] px-4 py-3 text-[15px] text-[#ffd9b3]">
          The automatic payment terms changed, so automatic payment is paused until you accept them again.
        </div>
      )}

      <p className="text-[15px] text-[#d4d4d4]">
        {autopay.enabled && autopay.method
          ? `Invoices are charged to ${autopay.method.label}${autopay.consentAt ? ` (agreed ${formatInstantDate(autopay.consentAt)})` : ""}.`
          : `Off: each invoice is emailed with a link to pay on Stripe, due ${billing.daysUntilDue} days after it's issued.`}
      </p>
      <p className="text-sm text-[#a8a8a8]">{FEE_LINE} It applies to invoices issued after you turn it on.</p>

      <div className="flex flex-wrap gap-2">
        {autopay.enabled ? (
          <>
            <Button label="Change method" onClick={() => setSetting(true)} className={ACTION_OUTLINE} />
            <Button label="Turn off" onClick={() => setTurningOff(true)} className={ACTION_DANGER} />
          </>
        ) : (
          <Button
            label={autopay.needsNewConsent ? "Review terms and turn on" : "Turn on"}
            onClick={() => setSetting(true)}
            className={ACTION_PRIMARY}
          />
        )}
      </div>

      {setting && (
        <AutopaySetup
          billing={billing}
          onClose={() => setSetting(false)}
          onSaved={(next) => {
            setSetting(false);
            onChanged(next);
          }}
          onStale={() => {
            setSetting(false);
            onStale();
          }}
        />
      )}
      <ConfirmModal
        isOpen={turningOff}
        onClose={() => setTurningOff(false)}
        title="Turn off automatic payment"
        message="Turn off automatic payment? Charges stop now, including retries of invoices already issued. Those stay payable from their link."
        confirmLabel="Turn off"
        busyLabel="Turning off…"
        destructive
        onConfirm={turnOff}
      />
    </section>
  );
}
