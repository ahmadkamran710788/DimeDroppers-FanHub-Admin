"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { centsToInput, dollarsToCents } from "@/utils/needs";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import SegmentedControl from "@/components/common/segmented-control";
import Select from "@/components/common/select";
import Textarea from "@/components/common/textarea";
import { formatCents, sponsorRequest } from "@/components/sponsor/sponsor-api";
import { ADJUST_REASONS, REJECT_REASONS } from "@/components/sponsor/affiliate-program/data";
import { ACTION_PRIMARY, LABEL, MONEY_INPUT, SELECT } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantReceiptDetail, ReviewAction, ReviewDecision } from "@/utils/types/affiliate-program";

interface DecisionFormProps {
  receipt: MerchantReceiptDetail;
  onDecided: (receipt: MerchantReceiptDetail) => void;
  // The receipt changed under us (409): load it again.
  onStale: () => void;
}

const LABELS: Record<ReviewAction, string> = { APPROVE: "Approve", REJECT: "Reject", REQUEST_INFO: "Ask the fan" };
const DONE: Record<ReviewAction, string> = {
  APPROVE: "Receipt approved",
  REJECT: "Receipt rejected",
  REQUEST_INFO: "Question sent to the fan",
};

// The store's decision on a receipt, from the actions it allows (FANHUB_MERCHANT_RECEIPTS_FRONTEND.md §2.4):
// approve at the fan's subtotal or a changed amount (with a reason), reject with a reason, or ask the fan.
// Every decision carries the receipt's lockVersion.
export default function DecisionForm({ receipt, onDecided, onStale }: DecisionFormProps) {
  const actions = receipt.allowedActions;
  const [action, setAction] = useState<ReviewAction>(actions[0] ?? "APPROVE");
  const [amount, setAmount] = useState(receipt.subtotalCents === null ? "" : centsToInput(receipt.subtotalCents));
  const [reasonCode, setReasonCode] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  if (actions.length === 0) return null;

  const cents = amount.trim() ? dollarsToCents(amount) : NaN;
  // Approving at another amount than the fan's subtotal needs a reason.
  const adjusted = action === "APPROVE" && receipt.subtotalCents !== null && cents !== receipt.subtotalCents;
  const needsReason = action === "REJECT" || adjusted;
  const reasons = action === "REJECT" ? REJECT_REASONS : ADJUST_REASONS;

  const clear = (key: string) => errors[key] && setErrors((prev) => ({ ...prev, [key]: "" }));

  function validate(): Record<string, string> {
    const out: Record<string, string> = {};
    if (action === "APPROVE") {
      if (!amount.trim()) out.amount = "Enter the eligible amount before tax and tip";
      else if (Number.isNaN(cents)) out.amount = "Enter an amount, e.g. 42.50";
      else if (cents > receipt.receiptTotalCents) out.amount = "The eligible amount cannot be more than the receipt total";
    }
    if (needsReason && !reasonCode) out.reasonCode = "Pick a reason";
    if (needsReason && reasonCode === "OTHER" && !message.trim()) out.message = "Add a message";
    if (action === "REQUEST_INFO" && !message.trim()) out.message = "Write your question";
    return out;
  }

  async function submit() {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    const text = message.trim() || null;
    const body: ReviewDecision =
      action === "APPROVE"
        ? {
            action,
            lockVersion: receipt.lockVersion,
            eligibleCents: cents,
            ...(adjusted && { reasonCode, message: text }),
          }
        : action === "REJECT"
          ? { action, lockVersion: receipt.lockVersion, reasonCode, message: text }
          : { action, lockVersion: receipt.lockVersion, message: message.trim() };
    setSaving(true);
    const r = await sponsorRequest<MerchantReceiptDetail>("POST", routes.api.merchantReceiptDecision(receipt.id), {
      body,
    });
    setSaving(false);
    if (r.view) {
      toast.success(adjusted ? "Receipt approved with a changed amount" : DONE[action]);
      onDecided(r.view);
      return;
    }
    const fields: Record<string, string> = {};
    for (const err of r.errors ?? []) {
      const key = err.path === "eligibleCents" ? "amount" : err.path;
      if (["amount", "reasonCode", "message"].includes(key) && !fields[key]) fields[key] = err.message;
    }
    setErrors(fields);
    toast.error(r.message ?? "Couldn't save the decision, please try again.");
    if (r.status === 409) onStale();
  }

  return (
    <div className="flex flex-col gap-4 rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] p-4">
      <p className={LABEL}>Your decision</p>
      {actions.length > 1 && (
        <SegmentedControl
          options={actions.map((a) => LABELS[a])}
          active={LABELS[action]}
          onChange={(label) => {
            const next = actions.find((a) => LABELS[a] === label);
            if (next) {
              setAction(next);
              setReasonCode("");
              setErrors({});
            }
          }}
          ariaLabel="Decision"
        />
      )}

      {action === "APPROVE" && (
        <Input
          label="Eligible amount before tax and tip"
          name="decision-amount"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value);
            clear("amount");
          }}
          placeholder="0.00"
          icon={<span className="text-[#a8a8a8]">$</span>}
          error={errors.amount}
          hint={
            receipt.subtotalCents === null
              ? `The fan didn't enter a subtotal. Receipt total: ${formatCents(receipt.receiptTotalCents)}.`
              : `The fan's subtotal: ${formatCents(receipt.subtotalCents)}. Change it only to correct it.`
          }
          hintClassName="text-[#a8a8a8]"
          variant="dark"
          labelClassName={LABEL}
          inputClassName={MONEY_INPUT}
        />
      )}

      {needsReason && (
        <Select
          label={action === "REJECT" ? "Reason (shown to the fan)" : "Why the amount changed"}
          name="decision-reason"
          value={reasonCode}
          onChange={(e) => {
            setReasonCode(e.target.value);
            clear("reasonCode");
          }}
          options={reasons}
          placeholder="Pick a reason"
          error={errors.reasonCode}
          variant="dark"
          labelClassName={LABEL}
          selectClassName={SELECT}
        />
      )}

      {(action !== "APPROVE" || adjusted) && (
        <Textarea
          label={action === "REQUEST_INFO" ? "Your question to the fan" : "Message to the fan · optional unless Other"}
          name="decision-message"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            clear("message");
          }}
          placeholder={action === "REQUEST_INFO" ? "e.g. Please send a clearer photo" : "Keep it polite and factual"}
          maxLength={500}
          rows={3}
          error={errors.message}
          fieldVariant="dark"
          labelClassName={LABEL}
        />
      )}

      <Button
        label={saving ? "Saving…" : adjusted ? "Approve changed amount" : LABELS[action]}
        onClick={submit}
        disabled={saving}
        className={cn(ACTION_PRIMARY, "self-start")}
      />
    </div>
  );
}
