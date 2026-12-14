"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import Modal from "@/components/common/modal";
import { HINT } from "@/components/sponsor/styles";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import {
  ACTION_OUTLINE,
  ACTION_PRIMARY,
  DARK_MODAL,
  INPUT,
  LABEL,
} from "@/components/sponsor/affiliate-program/styles";
import { midsSchema } from "@/components/sponsor/affiliate-program/stores/schema";
import {
  MID_FIELD_OF,
  MID_HELP,
  midsBody,
  midsFormOf,
  type MidsFormState,
} from "@/components/sponsor/affiliate-program/stores/data";
import type { MerchantLocation } from "@/utils/types/affiliate-program";

interface MidsDialogProps {
  store: MerchantLocation;
  onClose: () => void;
  // The store as the server answered the save.
  onSaved: (store: MerchantLocation) => void;
}

const field = { variant: "dark" as const, labelClassName: LABEL, inputClassName: INPUT };

// Adds or changes a switched-on store's merchant IDs from its card processor (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md
// §4.1, §4.3): PUT /locations/:id/mids with the schemes that changed; emptying a saved one removes it. The IDs go
// to the card networks right after the save, and a changed one needs a new test purchase.
export default function MidsDialog({ store, onClose, onSaved }: MidsDialogProps) {
  const verification = store.merchant?.cardVerification;
  const [saved] = useState<MidsFormState>(() => midsFormOf(verification?.mids ?? []));
  const [form, setForm] = useState<MidsFormState>(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const onText = (key: keyof MidsFormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  async function save() {
    if (!(await validateAndSetErrors(midsSchema, form, setErrors))) return;
    const body = midsBody(form, saved);
    if (Object.keys(body).length === 0) {
      if (Object.values(form).every((v) => !v.trim())) toast.error("Enter at least one merchant ID");
      else onClose();
      return;
    }
    setSaving(true);
    const r = await sponsorRequest<MerchantLocation>("PUT", routes.api.merchantLocationMids(store.id), { body });
    setSaving(false);
    if (r.view) {
      toast.success("Merchant IDs saved. They're being checked with the card networks.");
      onSaved(r.view);
      return;
    }
    const fields: Record<string, string> = {};
    for (const err of r.errors ?? []) {
      const key = MID_FIELD_OF[err.path];
      if (key && !fields[key]) fields[key] = err.message;
    }
    setErrors(fields);
    toast.error(r.message ?? "Couldn't save the merchant IDs, please try again.");
  }

  return (
    <Modal isOpen onClose={() => !saving && onClose()} className={DARK_MODAL}>
      <div>
        <h2 className="font-display font-black uppercase text-[26px] leading-tight">Merchant IDs</h2>
        <p className="mt-1 text-[15px] text-[#d4d4d4]">{store.name || "Unnamed store"}</p>
      </div>

      <div className="min-h-0 overflow-y-auto pr-1 flex flex-col gap-5">
        <p className="text-sm leading-[1.5] text-[#bdbdbd] rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] p-4">
          {MID_HELP}
        </p>
        {verification?.status === "VERIFIED" && (
          <p className="text-sm text-[#ffc999]">
            This store is verified. Changing or removing a merchant ID needs a new test purchase.
          </p>
        )}

        <fieldset className="flex flex-col gap-3">
          <legend className="text-base font-bold mb-2">Visa</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Visa merchant ID (VMID)"
              name="mid-visa-vmid"
              value={form.visaVmid}
              onChange={onText("visaVmid")}
              placeholder="6 to 12 digits"
              inputMode="numeric"
              error={errors.visaVmid}
              {...field}
            />
            <Input
              label="Visa store ID (VSID) · optional"
              name="mid-visa-store"
              value={form.visaStoreId}
              onChange={onText("visaStoreId")}
              placeholder="8 to 10 digits"
              inputMode="numeric"
              error={errors.visaStoreId}
              {...field}
            />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="text-base font-bold mb-2">Mastercard</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Mastercard merchant ID"
              name="mid-mastercard-mid"
              value={form.mastercardMid}
              onChange={onText("mastercardMid")}
              placeholder="Letters and digits"
              error={errors.mastercardMid}
              {...field}
            />
            <Input
              label="Mastercard location ID"
              name="mid-mastercard-location"
              value={form.mastercardLocationId}
              onChange={onText("mastercardLocationId")}
              placeholder="Letters and digits"
              error={errors.mastercardLocationId}
              {...field}
            />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="text-base font-bold mb-2">American Express</legend>
          <Input
            label="American Express SE number"
            name="mid-amex-se"
            value={form.amexSeNumber}
            onChange={onText("amexSeNumber")}
            placeholder="10 digits"
            inputMode="numeric"
            error={errors.amexSeNumber}
            className="sm:max-w-[calc(50%-0.5rem)]"
            {...field}
          />
        </fieldset>

        <p className={HINT}>
          Leave a card scheme empty if you don&apos;t accept it. Emptying a saved one removes it. Saved IDs are sent to
          the card networks at once; their answer can take 1–10 business days.
        </p>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button label="Cancel" onClick={onClose} disabled={saving} className={ACTION_OUTLINE} />
        <Button label={saving ? "Saving…" : "Save merchant IDs"} onClick={save} disabled={saving} className={ACTION_PRIMARY} />
      </div>
    </Modal>
  );
}
