"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { toIsoDate } from "@/utils/helper";
import { zoneOptions } from "@/utils/time-zone";
import { validateAndSetErrors } from "@/utils/validation";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import Loader from "@/components/common/loader";
import RadioCards from "@/components/common/radio-cards";
import Select from "@/components/common/select";
import Textarea from "@/components/common/textarea";
import { HINT, HINT_LINK } from "@/components/sponsor/styles";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import { offerSchema } from "@/components/sponsor/affiliate-program/offers/schema";
import CheckList, { type CheckListItem } from "@/components/sponsor/affiliate-program/offers/offer-form/check-list";
import OrgSearch from "@/components/sponsor/affiliate-program/offers/offer-form/org-search";
import {
  changedBody,
  createBody,
  defaultZone,
  emptyForm,
  FIELD_OF,
  formOf,
  type OfferFormState,
} from "@/components/sponsor/affiliate-program/offers/offer-form/form-state";
import { DISCLOSURE, SCOPE_LABELS, percentOf } from "@/components/sponsor/affiliate-program/data";
import {
  ACTION_OUTLINE,
  ACTION_PRIMARY,
  INPUT,
  LABEL,
  MONEY_INPUT,
  PANEL,
  PANEL_TITLE,
  SELECT,
} from "@/components/sponsor/affiliate-program/styles";
import type {
  CountedPage,
  MerchantAssociationStatus,
  MerchantLocationList,
  MerchantOrganizationRow,
  Offer,
  OfferOptions,
  OfferScope,
  OfferVersion,
  OrgSearchItem,
} from "@/utils/types/affiliate-program";

interface OfferFormProps {
  options: OfferOptions;
  // Editing this offer's draft; a new offer when left out.
  offerId?: string;
  draft?: OfferVersion;
  onSaved: (offer: Offer) => void;
  onCancel: () => void;
}

const SCOPE_HINTS: Record<OfferScope, string> = {
  STORE: "The whole receipt counts, whatever was bought.",
  PRODUCT: "Only one product or product line counts, e.g. hoodies.",
};

// The fields typed as free text (not the scope, benefit type or lists).
type TextKey = { [K in keyof OfferFormState]: string extends OfferFormState[K] ? K : never }[keyof OfferFormState];

// A field on a dark card.
const field = { variant: "dark" as const, labelClassName: LABEL, inputClassName: INPUT };
// Native date and time pickers with light icons on the dark field.
const PICKER = cn(INPUT, "[color-scheme:dark]");

// Creates an offer (a draft) or edits a draft (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.2–3.3). The fan benefit is
// only shown to fans; the commission is what the merchant owes on each approved receipt.
export default function OfferForm({ options, offerId, draft, onSaved, onCancel }: OfferFormProps) {
  const [saved] = useState<OfferFormState | null>(() => (draft ? formOf(draft) : null));
  const [form, setForm] = useState<OfferFormState>(
    () => saved ?? emptyForm(options.receiptWindowDays.default, defaultZone(), toIsoDate(new Date()))
  );
  // Until the merchant picks a zone, a new offer follows its first store's zone (as the server would).
  const [zonePicked, setZonePicked] = useState(Boolean(draft));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const stores = useAffiliateGet<MerchantLocationList>(routes.api.merchantLocations, {
    status: "active",
    page: 1,
    limit: 100,
  });
  const links = useAffiliateGet<CountedPage<MerchantOrganizationRow, MerchantAssociationStatus>>(
    routes.api.merchantAssociations,
    { status: "active", page: 1, limit: 100 }
  );
  // Organizations ticked in Find organizations, so they keep a name in the list once the search moves on.
  const [found, setFound] = useState<Record<string, OrgSearchItem>>({});

  const set = <K extends keyof OfferFormState>(key: K, value: OfferFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };
  const onText = (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    set(key, e.target.value);

  // The stores to pick: the active ones, plus any the draft has that were switched off or deleted since.
  const storeItems: CheckListItem[] = (stores.view?.items ?? []).map((s) => ({
    id: s.id,
    label: s.name || "Unnamed store",
    hint: [s.city, s.state].filter(Boolean).join(", ") || undefined,
  }));
  for (const l of draft?.locations ?? [])
    if (l.sponsorLocationId && !storeItems.some((i) => i.id === l.sponsorLocationId))
      storeItems.push({
        id: l.sponsorLocationId,
        label: l.name || "Store",
        hint: "Switched off in Stores: switch it on or remove it before publishing",
        disabled: true,
        warn: true,
      });
  // The organizations to pick, by schoolId: the merchant's active ones, the draft's (one removed since is
  // flagged), and those ticked in Find organizations.
  const orgItems: CheckListItem[] = (links.view?.items ?? []).map((a) => ({
    id: a.organization.schoolId,
    label: a.organization.name ?? "Organization",
    hint: [a.organization.city, a.organization.state].filter(Boolean).join(", ") || undefined,
  }));
  const inactive = new Set(
    (draft?.organizations ?? []).filter((o) => o.associationStatus !== "ACTIVE").map((o) => o.schoolId)
  );
  for (const o of draft?.organizations ?? [])
    if (!orgItems.some((i) => i.id === o.schoolId))
      orgItems.push({
        id: o.schoolId,
        label: o.schoolName ?? "Organization",
        ...(inactive.has(o.schoolId) && {
          hint: "Removed from your organizations. Keep it ticked to add it back when you save, or untick it.",
          warn: true,
        }),
      });
  for (const item of Object.values(found))
    if (!orgItems.some((i) => i.id === item.schoolId))
      orgItems.push({
        id: item.schoolId,
        label: item.name ?? "Organization",
        hint: item.added
          ? [item.city, item.state].filter(Boolean).join(", ") || undefined
          : "Added to your organizations when you save",
      });

  // The ticked stores the server can search around: switched on, with a map pin.
  const searchStoreIds = form.sponsorLocationIds.filter((id) =>
    stores.view?.items.some((s) => s.id === id && s.isActive && s.latitude !== null && s.longitude !== null)
  );

  function toggleFound(item: OrgSearchItem, on: boolean) {
    if (on) setFound((prev) => ({ ...prev, [item.schoolId]: item }));
    set("schoolIds", on ? [...form.schoolIds, item.schoolId] : form.schoolIds.filter((id) => id !== item.schoolId));
  }

  function pickStores(ids: string[]) {
    set("sponsorLocationIds", ids);
    if (zonePicked || ids.length === 0) return;
    const first = stores.view?.items.find((s) => s.id === ids[0]);
    if (first?.merchant?.timezone) setForm((prev) => ({ ...prev, timezone: first.merchant?.timezone ?? prev.timezone }));
  }

  async function save() {
    if (!(await validateAndSetErrors(offerSchema(options), form, setErrors))) {
      toast.error("Check the highlighted fields");
      return;
    }
    let r;
    if (offerId && saved) {
      const body = changedBody(form, saved);
      // A removed organization still ticked is added back, as its hint says, even when the list didn't change.
      if (form.schoolIds.some((id) => inactive.has(id)) && !body.schoolIds) body.schoolIds = form.schoolIds;
      if (Object.keys(body).length === 0) {
        onCancel();
        return;
      }
      setSaving(true);
      r = await sponsorRequest<Offer>("PATCH", routes.api.merchantOfferDraft(offerId), { body });
    } else {
      setSaving(true);
      r = await sponsorRequest<Offer>("POST", routes.api.merchantOffers, { body: createBody(form) });
    }
    setSaving(false);
    if (r.view) {
      toast.success(offerId ? "Draft saved" : "Offer created as a draft");
      onSaved(r.view);
      return;
    }
    const fields: Record<string, string> = {};
    for (const err of r.errors ?? []) {
      const key = FIELD_OF[err.path.split(/[.[]/)[0]];
      if (key && !fields[key]) fields[key] = err.message;
    }
    setErrors(fields);
    toast.error(r.message ?? "Couldn't save the offer, please try again.");
  }

  const band = options.rateBand;
  const limits = options.limits;
  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Offer" className={PANEL}>
        <h3 className={PANEL_TITLE}>Offer</h3>
        <Input
          label="Title"
          name="offer-title"
          value={form.title}
          onChange={onText("title")}
          placeholder="e.g. 10% off hoodies"
          maxLength={limits.titleMax}
          required
          error={errors.title}
          {...field}
        />
        <Textarea
          label="Short description · optional"
          name="offer-description"
          value={form.shortDescription}
          onChange={onText("shortDescription")}
          placeholder="e.g. Show your Dime QR at the till"
          maxLength={limits.shortDescriptionMax}
          rows={2}
          error={errors.shortDescription}
          fieldVariant="dark"
          labelClassName={LABEL}
        />
        <div className="flex flex-col gap-2">
          <p id="offer-scope" className={LABEL}>
            Applies to
          </p>
          <RadioCards
            options={options.scopes.map((s) => ({
              value: s.value,
              label: SCOPE_LABELS[s.value] ?? s.label,
              description: SCOPE_HINTS[s.value],
            }))}
            value={form.scope}
            onChange={(scope) => set("scope", scope)}
            labelledBy="offer-scope"
          />
        </div>
        {form.scope === "PRODUCT" && (
          <Input
            label="Product"
            name="offer-product"
            value={form.productName}
            onChange={onText("productName")}
            placeholder="e.g. Hoodies"
            maxLength={limits.productNameMax}
            required
            error={errors.productName}
            {...field}
          />
        )}
      </section>

      <section aria-label="Fan benefit" className={PANEL}>
        <div>
          <h3 className={PANEL_TITLE}>Fan benefit</h3>
          <p className={cn(HINT, "mt-1")}>
            Shown to fans and given by your store at the till. It never changes the commission.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Benefit"
            name="offer-benefit-type"
            value={form.benefitType}
            onChange={(e) => set("benefitType", e.target.value as OfferFormState["benefitType"])}
            options={options.benefitTypes}
            variant="dark"
            labelClassName={LABEL}
            selectClassName={SELECT}
          />
          {form.benefitType === "PERCENT_OFF" && (
            <Input
              label="Percent off"
              name="offer-benefit-percent"
              value={form.benefitPercent}
              onChange={onText("benefitPercent")}
              placeholder="10"
              suffix="%"
              required
              error={errors.benefitPercent}
              {...field}
            />
          )}
          {form.benefitType === "AMOUNT_OFF" && (
            <Input
              label="Amount off"
              name="offer-benefit-amount"
              value={form.benefitAmount}
              onChange={onText("benefitAmount")}
              placeholder="5.00"
              icon={<span className="text-[#a8a8a8]">$</span>}
              required
              error={errors.benefitAmount}
              {...field}
              inputClassName={MONEY_INPUT}
            />
          )}
          {form.benefitType === "OTHER" && (
            <Input
              label="What fans get"
              name="offer-benefit-text"
              value={form.fanBenefit}
              onChange={onText("fanBenefit")}
              placeholder="e.g. Free drink with any pizza"
              maxLength={limits.fanBenefitMax}
              required
              error={errors.fanBenefit}
              {...field}
            />
          )}
        </div>
        <Textarea
          label="Terms fans see · optional"
          name="offer-disclosure"
          value={form.legalDisclosure}
          onChange={onText("legalDisclosure")}
          placeholder="e.g. One per visit. Not valid with other offers."
          maxLength={limits.legalDisclosureMax}
          rows={2}
          error={errors.legalDisclosure}
          fieldVariant="dark"
          labelClassName={LABEL}
        />
        <Textarea
          label="Exclusions · optional"
          name="offer-exclusions"
          value={form.exclusions}
          onChange={onText("exclusions")}
          placeholder="e.g. Clearance items"
          maxLength={limits.exclusionsMax}
          rows={2}
          error={errors.exclusions}
          fieldVariant="dark"
          labelClassName={LABEL}
        />
        <p className={HINT}>
          No donation, charity or tax claims, and never a percent &quot;going to the school&quot;. If needed, say:{" "}
          {DISCLOSURE}
        </p>
      </section>

      <section aria-label="Commission and rules" className={PANEL}>
        <div>
          <h3 className={PANEL_TITLE}>Commission and rules</h3>
          <p className={cn(HINT, "mt-1")}>
            You owe this commission on each approved receipt&apos;s amount before tax and tip. Allowed:{" "}
            {percentOf(band.minBps)}–{percentOf(band.maxBps)}.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Input
            label="Commission"
            name="offer-commission"
            value={form.commissionPercent}
            onChange={onText("commissionPercent")}
            placeholder={String(band.minBps / 100)}
            suffix="%"
            required
            error={errors.commissionPercent}
            {...field}
          />
          <Input
            label="Minimum purchase"
            name="offer-minimum"
            value={form.minimumPurchase}
            onChange={onText("minimumPurchase")}
            placeholder="None"
            icon={<span className="text-[#a8a8a8]">$</span>}
            error={errors.minimumPurchase}
            {...field}
            inputClassName={MONEY_INPUT}
          />
          <Input
            label="Days to upload a receipt"
            name="offer-receipt-window"
            value={form.receiptWindowDays}
            onChange={onText("receiptWindowDays")}
            type="number"
            required
            error={errors.receiptWindowDays}
            hint={`${options.receiptWindowDays.min}–${options.receiptWindowDays.max} days after the purchase`}
            hintClassName="text-[#a8a8a8]"
            {...field}
          />
          <Input
            label="Most approved receipts"
            name="offer-max-claims"
            value={form.maxApprovedClaims}
            onChange={onText("maxApprovedClaims")}
            placeholder="No limit"
            type="number"
            error={errors.maxApprovedClaims}
            {...field}
          />
        </div>
      </section>

      <section aria-label="Dates" className={PANEL}>
        <div>
          <h3 className={PANEL_TITLE}>Dates</h3>
          <p className={cn(HINT, "mt-1")}>Set in the offer&apos;s time zone. Leave the end empty to run until you end it.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Input
            label="Starts"
            name="offer-start-date"
            value={form.startDate}
            onChange={onText("startDate")}
            type="date"
            required
            error={errors.startDate}
            variant="dark"
            labelClassName={LABEL}
            inputClassName={PICKER}
          />
          <Input
            label="At"
            name="offer-start-time"
            value={form.startTime}
            onChange={onText("startTime")}
            type="time"
            required
            error={errors.startTime}
            variant="dark"
            labelClassName={LABEL}
            inputClassName={PICKER}
          />
          <Input
            label="Ends · optional"
            name="offer-end-date"
            value={form.endDate}
            onChange={onText("endDate")}
            type="date"
            error={errors.endDate}
            variant="dark"
            labelClassName={LABEL}
            inputClassName={PICKER}
          />
          <Input
            label="At"
            name="offer-end-time"
            value={form.endTime}
            onChange={onText("endTime")}
            type="time"
            disabled={!form.endDate}
            variant="dark"
            labelClassName={LABEL}
            inputClassName={PICKER}
          />
        </div>
        <Select
          label="Time zone"
          name="offer-timezone"
          value={form.timezone}
          onChange={(e) => {
            setZonePicked(true);
            set("timezone", e.target.value);
          }}
          options={zoneOptions(form.timezone)}
          error={errors.timezone}
          variant="dark"
          className="max-w-[320px]"
          labelClassName={LABEL}
          selectClassName={SELECT}
        />
      </section>

      <section aria-label="Stores and organizations" className={PANEL}>
        <h3 className={PANEL_TITLE}>Where and for whom</h3>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-2">
            <p className={LABEL}>Stores</p>
            {stores.loading ? (
              <Loader />
            ) : storeItems.length === 0 ? (
              <p className={HINT}>
                No store takes part yet. Switch one on in{" "}
                <Link href={routes.ui.sponsor.affiliateStores} className={HINT_LINK}>
                  Stores
                </Link>
                .
              </p>
            ) : (
              <CheckList
                idPrefix="offer-store"
                items={storeItems}
                value={form.sponsorLocationIds}
                onChange={pickStores}
                max={limits.locationsPerOfferMax}
                error={errors.sponsorLocationIds}
              />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <p className={LABEL}>Organizations</p>
            {links.loading ? (
              <Loader />
            ) : orgItems.length === 0 ? (
              <>
                <p className={HINT}>No organization yet. Find one below and tick it.</p>
                {errors.schoolIds && <p className="text-xs text-red-500">{errors.schoolIds}</p>}
              </>
            ) : (
              <CheckList
                idPrefix="offer-org"
                items={orgItems}
                value={form.schoolIds}
                onChange={(ids) => set("schoolIds", ids)}
                max={limits.organizationsPerOfferMax}
                error={errors.schoolIds}
              />
            )}
          </div>
        </div>
        <OrgSearch
          storeIds={searchStoreIds}
          picked={form.schoolIds}
          max={limits.organizationsPerOfferMax}
          onToggle={toggleFound}
        />
        <p className={HINT}>Only fans who follow one of these organizations can use the offer. You can save a draft without them.</p>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button
          label={saving ? "Saving…" : offerId ? "Save draft" : "Create draft"}
          onClick={save}
          disabled={saving}
          className={ACTION_PRIMARY}
        />
        <Button label="Cancel" onClick={onCancel} disabled={saving} className={ACTION_OUTLINE} />
      </div>
    </div>
  );
}
