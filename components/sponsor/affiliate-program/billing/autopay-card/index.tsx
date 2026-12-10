import { formatInstantDate } from "@/utils/helper";
import Button from "@/components/common/button";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { FEE_LINE } from "@/components/sponsor/affiliate-program/billing/autopay-setup";
import { ACTION_OUTLINE, ACTION_PRIMARY, PANEL, PANEL_TITLE } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantBilling } from "@/utils/types/affiliate-program";

interface AutopayCardProps {
  billing: MerchantBilling;
  // Set up or Change method: open the autopay setup.
  onSetUp: () => void;
}

// Automatic payment, which is required (FANHUB_MERCHANT_BILLING_FRONTEND.md §0, §2): on with its method (Change),
// or not set up / paused until the new terms are accepted, when offers can't be published or resumed and the next
// invoice pauses the live ones. It can't be turned off; only switched to another card or bank account.
export default function AutopayCard({ billing, onSetUp }: AutopayCardProps) {
  const { autopay } = billing;
  const status = autopay.enabled
    ? { label: "On", tone: "green" as const }
    : autopay.needsNewConsent
      ? { label: "Paused", tone: "amber" as const }
      : { label: "Not set up", tone: "red" as const };

  return (
    <section aria-label="Automatic payment" className={PANEL}>
      <div className="flex flex-wrap items-center gap-3">
        <h3 className={PANEL_TITLE}>Automatic payment</h3>
        <StatusBadge label={status.label} tone={status.tone} className="text-sm" />
        <StatusBadge label="Required" tone="grey" className="text-sm" />
      </div>

      {autopay.needsNewConsent ? (
        <div role="alert" className="rounded-[12px] border border-[#5a3a12] bg-[#2a1d0c] px-4 py-3 text-[15px] text-[#ffd9b3]">
          The automatic payment terms changed: they now cover the cashback your offers give fans. Automatic payment is
          paused until you accept them, so cashback is not sent to fans, you can&apos;t publish or resume offers, and an
          invoice issued meanwhile pauses your live offers.
        </div>
      ) : (
        !autopay.enabled && (
          <div role="alert" className="rounded-[12px] border border-[#5a2a2a] bg-[#2a1414] px-4 py-3 text-[15px] text-[#ffb4b4]">
            {autopay.consentAt
              ? "The card or bank account you chose was removed, so automatic payment is off. "
              : "Automatic payment isn't set up. "}
            You can&apos;t publish or resume offers until you choose a card or US bank account, and an invoice
            issued without one pauses your live offers.
          </div>
        )
      )}

      {autopay.enabled && autopay.method && (
        <p className="text-[15px] text-[#d4d4d4]">
          Commission and fan cashback are charged to {autopay.method.label}
          {autopay.consentAt ? ` (agreed ${formatInstantDate(autopay.consentAt)})` : ""}.
          {!autopay.method.isUsable && (
            <span className="text-[#ffc999]">
              {" "}
              It can&apos;t be charged right now (an expired card or an unverified bank account): choose another one.
            </span>
          )}
        </p>
      )}
      <p className="text-sm text-[#a8a8a8]">
        {FEE_LINE} Choosing another one charges any failed or unpaid invoice again with it.
      </p>

      <div className="flex flex-wrap gap-2">
        {autopay.enabled ? (
          <Button label="Change method" onClick={onSetUp} className={ACTION_OUTLINE} />
        ) : (
          <Button
            label={autopay.needsNewConsent ? "Review terms and agree" : "Set up automatic payment"}
            onClick={onSetUp}
            className={ACTION_PRIMARY}
          />
        )}
      </div>
    </section>
  );
}
