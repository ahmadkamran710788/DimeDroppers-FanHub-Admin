"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import { toIsoDate } from "@/utils/helper";
import { zoneOptions } from "@/utils/time-zone";
import { validateAndSetErrors } from "@/utils/validation";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import Select from "@/components/common/select";
import Textarea from "@/components/common/textarea";
import { HINT } from "@/components/sponsor/styles";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import { offerSchema } from "@/components/sponsor/affiliate-program/offers/schema";
import OrgPane, { type OrgPaneStore } from "@/components/sponsor/affiliate-program/offers/offer-form/org-pane";
import PickedOrgs from "@/components/sponsor/affiliate-program/offers/offer-form/picked-orgs";
import StoreCards, { type StoreCardItem } from "@/components/sponsor/affiliate-program/offers/offer-form/store-cards";
import { useStoreOrgs } from "@/components/sponsor/affiliate-program/offers/offer-form/use-store-orgs";
import {
  changedBody,
  createBody,
  defaultZone,
  emptyForm,
  FIELD_OF,
  formOf,
  type OfferFormState,
} from "@/components/sponsor/affiliate-program/offers/offer-form/form-state";
import {
  BENEFIT_LABELS,
  DISCLOSURE,
  SCOPE_LABELS,
  centsLabel,
  percentOf,
} from "@/components/sponsor/affiliate-program/data";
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
import type { RemovableChip } from "@/components/common/removable-chips";
import type {
  MerchantLocationList,
  Offer,
  OfferOptions,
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

// The purchase the cashback example is worked out on.
const EXAMPLE_PURCHASE_CENTS = 2500;
const MONEY_TEXT = /^\d+(\.\d{1,2})?$/;

// What the cashback costs the merchant, in words, as it is typed (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §5).
function cashbackExample(form: OfferFormState): string {
  switch (form.benefitType) {
    case "PERCENT_OFF": {
      const percent = Number(form.benefitPercent);
      if (!MONEY_TEXT.test(form.benefitPercent.trim()) || percent <= 0 || percent > 100)
        return "Fans get this percent of each purchase back.";
      const cost = Math.round((EXAMPLE_PURCHASE_CENTS * percent) / 100);
      return `Fans get ${percent}% back. A ${centsLabel(EXAMPLE_PURCHASE_CENTS)} purchase costs you ${centsLabel(cost)} cashback.`;
    }
    case "AMOUNT_OFF": {
      const amount = Number(form.benefitAmount);
      if (!MONEY_TEXT.test(form.benefitAmount.trim()) || amount <= 0) return "Fans get this amount back on each purchase.";
      return `Fans get ${centsLabel(Math.round(amount * 100))} back on each purchase (never more than the purchase).`;
    }
    case "OTHER":
      return "Your store gives this itself. No cashback is paid.";
    default:
      return "Fans get no cashback. You still pay the commission on each purchase.";
  }
}

// The fields typed as free text (not the scope, benefit type or lists).
type TextKey = { [K in keyof OfferFormState]: string extends OfferFormState[K] ? K : never }[keyof OfferFormState];

// A field on a dark card.
const field = { variant: "dark" as const, labelClassName: LABEL, inputClassName: INPUT };
// Native date and time pickers with light icons on the dark field.
const PICKER = cn(INPUT, "[color-scheme:dark]");

// Creates an offer (a draft) or edits a draft (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.2–3.3). Since 9 Dec 2026
// (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §5) an offer covers the whole card payment at its stores, the fan
// benefit is cashback the merchant pays after each purchase, and the commission is owed on each credited purchase.
export default function OfferForm({ options, offerId, draft, onSaved, onCancel }: OfferFormProps) {
  const [saved] = useState<OfferFormState | null>(() => (draft ? formOf(draft) : null));
  // A draft made for one product (before 9 Dec 2026) becomes a whole-store one: saving sends the new scope.
  const [form, setForm] = useState<OfferFormState>(() =>
    saved ? { ...saved, scope: "STORE" } : emptyForm(defaultZone(), toIsoDate(new Date()))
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
  // Organizations ticked near a store (in its list or its filter), so they keep a name once the list moves on.
  const [found, setFound] = useState<Record<string, OrgSearchItem>>({});
  // The store each organization was ticked at (schoolId → sponsorLocationId), so one near two stores is picked at
  // one of them. Only how the form groups them, never sent: an offer's organizations count at all its stores.
  const [pickedAt, setPickedAt] = useState<Record<string, string>>({});
  // The store card last opened: its organizations show on the right.
  const [source, setSource] = useState<string | null>(null);

  const set = <K extends keyof OfferFormState>(key: K, value: OfferFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };
  const onText = (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    set(key, e.target.value);

  // A store switched on (its card opens), and one organizations can be searched around: switched on, with a map pin.
  const openable = (id: string) => Boolean(stores.view?.items.some((s) => s.id === id && s.isActive));
  const searchable = (id: string) =>
    Boolean(stores.view?.items.some((s) => s.id === id && s.isActive && s.latitude !== null && s.longitude !== null));
  // Each ticked store's nearby organizations, shown on the right when its card is open.
  const searchStoreIds = form.sponsorLocationIds.filter(searchable);
  const storeOrgs = useStoreOrgs(searchStoreIds);
  // The given stores an organization is near, nearest first: in their loaded lists, or ticked from a filter there.
  function storesNear(schoolId: string, among: string[]): string[] {
    const miles = new Map<string, number>();
    for (const id of among) {
      const org = storeOrgs.byStore[id]?.items?.find((o) => o.schoolId === schoolId);
      if (org) miles.set(id, org.distanceMiles ?? Infinity);
    }
    for (const near of found[schoolId]?.nearStores ?? [])
      if (among.includes(near.sponsorLocationId) && !miles.has(near.sponsorLocationId))
        miles.set(near.sponsorLocationId, near.distanceMiles);
    return [...miles.entries()].sort((a, b) => a[1] - b[1]).map(([id]) => id);
  }
  // The ticked store an organization is picked at: where it was ticked, else (a saved draft's) the nearest one it's
  // known to be near; undefined when it isn't in any ticked store's list.
  function ownerOf(schoolId: string): string | undefined {
    const at = pickedAt[schoolId];
    if (at && form.sponsorLocationIds.includes(at)) return at;
    return storesNear(schoolId, form.sponsorLocationIds)[0];
  }
  const storeName = (id: string) => stores.view?.items.find((s) => s.id === id)?.name || "another store";

  // A ticked store's line on its card: how many organizations are near it and how many of them are picked.
  function storeStatus(id: string): string | undefined {
    if (!openable(id)) return undefined;
    if (!searchable(id)) return "No map pin yet";
    const orgs = storeOrgs.byStore[id];
    if (!orgs) return "Loading nearby organizations…";
    if (!orgs.items) return "Couldn't load the nearby organizations";
    const picked = form.schoolIds.filter((schoolId) => ownerOf(schoolId) === id).length;
    return `${orgs.total.toLocaleString("en-US")} within 25 mi${picked > 0 ? ` · ${picked} picked` : ""}`;
  }

  // The stores to pick: the active ones, plus any the draft has that were switched off or deleted since.
  const storeItems: StoreCardItem[] = (stores.view?.items ?? []).map((s) => ({
    id: s.id,
    label: s.name || "Unnamed store",
    hint: [s.city, s.state].filter(Boolean).join(", ") || undefined,
    status: storeStatus(s.id),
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
  // Every ticked organization as a chip, by schoolId: named by the lists it was ticked in or the draft; one
  // removed from the merchant's organizations since is flagged.
  const inactive = new Set(
    (draft?.organizations ?? []).filter((o) => o.associationStatus !== "ACTIVE").map((o) => o.schoolId)
  );
  const orgChips: RemovableChip[] = form.schoolIds.map((id) => ({
    value: id,
    label: found[id]?.name ?? draft?.organizations.find((o) => o.schoolId === id)?.schoolName ?? "Organization",
    warn: inactive.has(id) && !found[id]?.added,
  }));
  // Ticked but not in the merchant's organizations yet: the server adds them on save.
  const hasNewOrg = form.schoolIds.some((id) => found[id] && !found[id].added && !inactive.has(id));

  // The card open on the left: the last one clicked while it's still ticked and switched on, else the first ticked
  // store that is.
  const active =
    source && form.sponsorLocationIds.includes(source) && openable(source)
      ? source
      : (form.sponsorLocationIds.find(openable) ?? null);
  const activeStore = active ? stores.view?.items.find((s) => s.id === active) : undefined;
  const paneStore: OrgPaneStore | null = activeStore
    ? {
        storeId: activeStore.id,
        name: activeStore.name || "Unnamed store",
        place: [activeStore.city, activeStore.state].filter(Boolean).join(", ") || undefined,
        pinned: searchable(activeStore.id),
        orgs: storeOrgs.byStore[activeStore.id],
      }
    : null;
  // A ticked organization picked at another store than the open one: that store's name.
  const pickedElsewhere = (schoolId: string) => {
    const owner = ownerOf(schoolId);
    return owner && owner !== active ? storeName(owner) : undefined;
  };

  function forget(schoolId: string) {
    setPickedAt((prev) => {
      const next = { ...prev };
      delete next[schoolId];
      return next;
    });
  }

  function pickOrg(org: OrgSearchItem, checked: boolean, storeId: string) {
    if (checked) {
      setFound((prev) => ({ ...prev, [org.schoolId]: org }));
      setPickedAt((prev) => ({ ...prev, [org.schoolId]: storeId }));
    } else {
      forget(org.schoolId);
    }
    set("schoolIds", checked ? [...form.schoolIds, org.schoolId] : form.schoolIds.filter((id) => id !== org.schoolId));
  }

  function unpickOrg(schoolId: string) {
    forget(schoolId);
    set("schoolIds", form.schoolIds.filter((id) => id !== schoolId));
  }

  function pickStores(ids: string[]) {
    // Unticking a store moves the organizations picked at it to the nearest ticked store they're near, or takes them
    // off the offer.
    const dropped = form.sponsorLocationIds.filter((id) => !ids.includes(id));
    if (dropped.length > 0) {
      const moved: Record<string, string> = {};
      const schoolIds = form.schoolIds.filter((schoolId) => {
        const owner = ownerOf(schoolId);
        if (!owner || !dropped.includes(owner)) return true;
        const next = storesNear(schoolId, ids)[0];
        if (next) moved[schoolId] = next;
        return Boolean(next);
      });
      if (Object.keys(moved).length > 0) setPickedAt((prev) => ({ ...prev, ...moved }));
      if (schoolIds.length !== form.schoolIds.length) set("schoolIds", schoolIds);
    }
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
          placeholder="e.g. 10% back on every purchase"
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
          placeholder="e.g. Pay with your linked card"
          maxLength={limits.shortDescriptionMax}
          rows={2}
          error={errors.shortDescription}
          fieldVariant="dark"
          labelClassName={LABEL}
        />
        <div className="flex flex-col gap-1">
          <p className={LABEL}>Applies to</p>
          <p className="text-[15px]">{SCOPE_LABELS.STORE}</p>
          <p className={HINT}>
            The whole card payment counts. Card purchases don&apos;t show what was bought, so offers are for the
            whole store.
            {saved?.scope === "PRODUCT" && " This draft was for one product: saving it makes it an offer for the entire transaction."}
          </p>
        </div>
      </section>

      <section aria-label="Fan cashback" className={PANEL}>
        <div>
          <h3 className={PANEL_TITLE}>Fan cashback</h3>
          <p className={cn(HINT, "mt-1")}>
            Paid back to the fan after each purchase with a linked card, charged to your automatic payment method. It
            never changes the commission.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Cashback"
            name="offer-benefit-type"
            value={form.benefitType}
            onChange={(e) => set("benefitType", e.target.value as OfferFormState["benefitType"])}
            options={options.benefitTypes.map((t) => ({ value: t.value, label: BENEFIT_LABELS[t.value] ?? t.label }))}
            variant="dark"
            labelClassName={LABEL}
            selectClassName={SELECT}
          />
          {form.benefitType === "PERCENT_OFF" && (
            <Input
              label="Percent back"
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
              label="Amount back"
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
              label="What your store gives"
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
        <p className="text-[15px] text-[#d4d4d4]">{cashbackExample(form)}</p>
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
          No donation, charity or tax claims, and never a percent &quot;going to the school&quot;. Fans see this line
          on every offer: {DISCLOSURE}
        </p>
      </section>

      <section aria-label="Commission and rules" className={PANEL}>
        <div>
          <h3 className={PANEL_TITLE}>Commission and rules</h3>
          <p className={cn(HINT, "mt-1")}>
            You owe this commission on each credited card purchase. Commission and cashback are both calculated on
            the full card amount, including tax and tip. Allowed: {percentOf(band.minBps)}–{percentOf(band.maxBps)}.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
            label="Most credited purchases"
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
        <div>
          <h3 className={PANEL_TITLE}>Where and for whom</h3>
          <p className={cn(HINT, "mt-1")}>
            Tick the stores the offer runs at. Click a store to see the organizations near it, and tick the ones whose
            fans can use the offer. An organization near more than one store is picked at one of them.
          </p>
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(300px,2fr)_3fr]">
          <StoreCards
            items={storeItems}
            loading={stores.loading}
            value={form.sponsorLocationIds}
            onChange={pickStores}
            max={limits.locationsPerOfferMax}
            error={errors.sponsorLocationIds}
            active={active}
            onActivate={setSource}
            paneId="offer-org-pane"
          />
          <OrgPane
            id="offer-org-pane"
            store={paneStore}
            value={form.schoolIds}
            full={form.schoolIds.length >= limits.organizationsPerOfferMax}
            pickedAt={pickedElsewhere}
            onPick={pickOrg}
            onRetry={storeOrgs.retry}
            onMore={storeOrgs.loadMore}
          />
        </div>
        <PickedOrgs
          chips={orgChips}
          max={limits.organizationsPerOfferMax}
          hasNew={hasNewOrg}
          error={errors.schoolIds}
          onRemove={unpickOrg}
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
