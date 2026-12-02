"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { centsToInput, dollarsToCents } from "@/utils/needs";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import Select from "@/components/common/select";
import Textarea from "@/components/common/textarea";
import { formatCents, sponsorRequest } from "@/components/sponsor/sponsor-api";
import { REVERSAL_REASONS } from "@/components/sponsor/affiliate-program/data";
import {
  ACTION_OUTLINE,
  ACTION_PRIMARY,
  LABEL,
  MONEY_INPUT,
  SELECT,
  SMALL_OUTLINE,
} from "@/components/sponsor/affiliate-program/styles";
import type { MerchantReceiptDetail, ReversalReason, ReverseBody } from "@/utils/types/affiliate-program";

interface CommissionBlockProps {
  receipt: MerchantReceiptDetail;
  onReversed: (receipt: MerchantReceiptDetail) => void;
  onStale: () => void;
}

// The commission an approved receipt makes owed, and Reverse for a return, chargeback or mistake
// (FANHUB_MERCHANT_STATEMENTS_FRONTEND.md §3). The amount taken back is the purchase amount, not the commission;
// the commission comes down to the commission on what is left. Nothing here is a payment.
export default function CommissionBlock({ receipt, onReversed, onStale }: CommissionBlockProps) {
  const commission = receipt.commission;
  const [reversing, setReversing] = useState(false);
  const [amount, setAmount] = useState("");
  const [reasonCode, setReasonCode] = useState<ReversalReason | "">("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  if (!commission) return null;
  const remaining = commission.remainingEligibleCents;

  async function reverse() {
    const cents = dollarsToCents(amount);
    const found: Record<string, string> = {};
    if (!amount.trim() || Number.isNaN(cents) || cents < 1) found.amount = "Enter the amount taken back, e.g. 12.50";
    else if (cents > remaining) found.amount = "You cannot reverse more than is left on this receipt";
    if (!reasonCode) found.reasonCode = "Pick a reason";
    if (reasonCode === "OTHER" && !message.trim()) found.message = "Add a message";
    setErrors(found);
    if (Object.keys(found).length || !reasonCode) return;

    const body: ReverseBody = {
      lockVersion: receipt.lockVersion,
      reversedEligibleCents: cents,
      reasonCode,
      message: message.trim() || null,
    };
    setSaving(true);
    const r = await sponsorRequest<MerchantReceiptDetail>("POST", routes.api.merchantReceiptReverse(receipt.id), {
      body,
    });
    setSaving(false);
    if (r.view) {
      toast.success("Commission reversed");
      setReversing(false);
      onReversed(r.view);
      return;
    }
    const fields: Record<string, string> = {};
    for (const err of r.errors ?? []) {
      const key = err.path === "reversedEligibleCents" ? "amount" : err.path;
      if (["amount", "reasonCode", "message"].includes(key) && !fields[key]) fields[key] = err.message;
    }
    if (/more than is left/i.test(r.message ?? "")) fields.amount = r.message ?? "";
    setErrors(fields);
    toast.error(r.message ?? "Couldn't reverse the commission, please try again.");
    if (r.status === 409) onStale();
  }

  const rows: [string, string][] = [
    ["Commission owed", formatCents(commission.accruedCents)],
    ["Reversed", commission.reversedCents ? `−${formatCents(commission.reversedCents)}` : formatCents(0)],
    ["Net commission", formatCents(commission.netCents)],
    ["Purchase amount left", formatCents(remaining)],
  ];

  return (
    <div className="flex flex-col gap-3 rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={LABEL}>Commission</p>
        {commission.canReverse && !reversing && (
          <Button label="Reverse" onClick={() => setReversing(true)} className={SMALL_OUTLINE} />
        )}
      </div>
      <dl className="grid gap-x-6 gap-y-2 grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col">
            <dt className="text-[13px] text-[#a8a8a8]">{label}</dt>
            <dd className="text-[15px] font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {reversing && (
        <div className="flex flex-col gap-3 border-t border-[#2a2a2a] pt-3">
          <p className="text-sm text-[#bdbdbd]">
            Enter the purchase amount that came back (a return, chargeback or mistake). The reversal goes on this
            month&apos;s statement.
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <Input
              label="Purchase amount taken back"
              name="reverse-amount"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount) setErrors((prev) => ({ ...prev, amount: "" }));
              }}
              placeholder={centsToInput(remaining)}
              icon={<span className="text-[#a8a8a8]">$</span>}
              error={errors.amount}
              variant="dark"
              className="flex-1 min-w-[200px]"
              labelClassName={LABEL}
              inputClassName={MONEY_INPUT}
            />
            <Button
              label="All of it"
              onClick={() => setAmount(centsToInput(remaining))}
              className={cn(SMALL_OUTLINE, "h-12 mb-[2px]")}
            />
          </div>
          <Select
            label="Reason"
            name="reverse-reason"
            value={reasonCode}
            onChange={(e) => {
              setReasonCode(e.target.value as ReversalReason);
              if (errors.reasonCode) setErrors((prev) => ({ ...prev, reasonCode: "" }));
            }}
            options={REVERSAL_REASONS}
            placeholder="Pick a reason"
            error={errors.reasonCode}
            variant="dark"
            labelClassName={LABEL}
            selectClassName={SELECT}
          />
          <Textarea
            label="Note · required for Other"
            name="reverse-message"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((prev) => ({ ...prev, message: "" }));
            }}
            maxLength={500}
            rows={2}
            error={errors.message}
            fieldVariant="dark"
            labelClassName={LABEL}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              label={saving ? "Reversing…" : "Reverse commission"}
              onClick={reverse}
              disabled={saving}
              className={ACTION_PRIMARY}
            />
            <Button label="Cancel" onClick={() => setReversing(false)} disabled={saving} className={ACTION_OUTLINE} />
          </div>
        </div>
      )}
    </div>
  );
}
