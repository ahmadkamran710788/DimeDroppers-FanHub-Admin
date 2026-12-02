import { centsToInput, dollarsToCents } from "@/utils/needs";
import { isoToZoned, US_TIME_ZONES, zonedToIso } from "@/utils/time-zone";
import type { OfferBenefitType, OfferForm, OfferScope, OfferVersion } from "@/utils/types/affiliate-program";

// The offer form as typed (strings), and its conversion to the API's body (cents, basis points, ISO dates with
// the offer zone's offset).

export interface OfferFormState {
  title: string;
  shortDescription: string;
  scope: OfferScope;
  productName: string;
  benefitType: OfferBenefitType;
  // Percent ("10"), dollars ("5.00") or words, by benefit type.
  benefitPercent: string;
  benefitAmount: string;
  fanBenefit: string;
  legalDisclosure: string;
  exclusions: string;
  // Percent ("8" = 800 bps).
  commissionPercent: string;
  // Dollars; "" for none.
  minimumPurchase: string;
  receiptWindowDays: string;
  // "" for no limit.
  maxApprovedClaims: string;
  // In `timezone`: yyyy-mm-dd and HH:mm. No end date = no end.
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  timezone: string;
  sponsorLocationIds: string[];
  // The organizations by id (the merchant's links, search results and the draft's alike); the server adds any
  // that isn't linked yet.
  schoolIds: string[];
}

// The viewer's zone when it's a US one; else Eastern.
export function defaultZone(): string {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return US_TIME_ZONES.some((z) => z.value === zone) ? zone : "America/New_York";
}

const text = (value: string | null) => value ?? "";
const bpsToPercent = (bps: number | null) => (bps === null ? "" : String(Number((bps / 100).toFixed(2))));

// A new offer: starts today, with the server's default receipt window.
export function emptyForm(receiptWindowDays: number, timezone: string, today: string): OfferFormState {
  return {
    title: "",
    shortDescription: "",
    scope: "STORE",
    productName: "",
    benefitType: "NONE",
    benefitPercent: "",
    benefitAmount: "",
    fanBenefit: "",
    legalDisclosure: "",
    exclusions: "",
    commissionPercent: "",
    minimumPurchase: "",
    receiptWindowDays: String(receiptWindowDays),
    maxApprovedClaims: "",
    startDate: today,
    startTime: "00:00",
    endDate: "",
    endTime: "23:59",
    timezone,
    sponsorLocationIds: [],
    schoolIds: [],
  };
}

// A saved version as the form shows it. Stores deleted since (no id) are left out: they can't be sent back.
export function formOf(version: OfferVersion): OfferFormState {
  const start = isoToZoned(version.startsAt, version.timezone);
  const end = version.endsAt ? isoToZoned(version.endsAt, version.timezone) : null;
  return {
    title: version.title,
    shortDescription: text(version.shortDescription),
    scope: version.scope,
    productName: text(version.productName),
    benefitType: version.benefitType,
    benefitPercent: bpsToPercent(version.benefitPercentBps),
    benefitAmount: version.benefitAmountCents === null ? "" : centsToInput(version.benefitAmountCents),
    fanBenefit: text(version.fanBenefit),
    legalDisclosure: text(version.legalDisclosure),
    exclusions: text(version.exclusions),
    commissionPercent: bpsToPercent(version.commissionRateBps),
    minimumPurchase: version.minimumPurchaseCents === null ? "" : centsToInput(version.minimumPurchaseCents),
    receiptWindowDays: String(version.receiptWindowDays),
    maxApprovedClaims: version.maxApprovedClaims === null ? "" : String(version.maxApprovedClaims),
    startDate: start.date,
    startTime: start.time,
    endDate: end?.date ?? "",
    endTime: end?.time ?? "23:59",
    timezone: version.timezone,
    sponsorLocationIds: version.locations.flatMap((l) => (l.sponsorLocationId ? [l.sponsorLocationId] : [])),
    schoolIds: version.organizations.map((o) => o.schoolId),
  };
}

const orNull = (value: string) => value.trim() || null;
const percentToBps = (value: string) => Math.round(Number(value) * 100);

// Every field of the body, with null for those that don't apply (a store-wide offer's product, another
// benefit type's value). Assumes the form passed the schema. Organizations go by schoolIds only, so
// associationIds is never sent.
function fullBody(form: OfferFormState): Required<Omit<OfferForm, "associationIds">> {
  return {
    title: form.title.trim(),
    shortDescription: orNull(form.shortDescription),
    scope: form.scope,
    productName: form.scope === "PRODUCT" ? orNull(form.productName) : null,
    benefitType: form.benefitType,
    benefitPercentBps: form.benefitType === "PERCENT_OFF" ? percentToBps(form.benefitPercent) : null,
    benefitAmountCents: form.benefitType === "AMOUNT_OFF" ? dollarsToCents(form.benefitAmount) : null,
    fanBenefit: form.benefitType === "OTHER" ? orNull(form.fanBenefit) : null,
    legalDisclosure: orNull(form.legalDisclosure),
    exclusions: orNull(form.exclusions),
    commissionRateBps: percentToBps(form.commissionPercent),
    minimumPurchaseCents: form.minimumPurchase.trim() ? dollarsToCents(form.minimumPurchase) : null,
    receiptWindowDays: Number(form.receiptWindowDays),
    maxApprovedClaims: form.maxApprovedClaims.trim() ? Number(form.maxApprovedClaims) : null,
    startsAt: zonedToIso(form.startDate, form.startTime, form.timezone),
    endsAt: form.endDate ? zonedToIso(form.endDate, form.endTime || "23:59", form.timezone) : null,
    timezone: form.timezone,
    sponsorLocationIds: form.sponsorLocationIds,
    schoolIds: form.schoolIds,
  };
}

// Fields a scope or benefit type makes irrelevant: the server clears them itself on a change, and refuses them
// when sent with the wrong type, so they are never sent.
function irrelevant(form: OfferFormState): (keyof OfferForm)[] {
  const out: (keyof OfferForm)[] = [];
  if (form.scope !== "PRODUCT") out.push("productName");
  if (form.benefitType !== "PERCENT_OFF") out.push("benefitPercentBps");
  if (form.benefitType !== "AMOUNT_OFF") out.push("benefitAmountCents");
  if (form.benefitType !== "OTHER") out.push("fanBenefit");
  return out;
}

// POST /offers: the fields that apply, without empty optional ones.
export function createBody(form: OfferFormState): OfferForm {
  const body: Partial<Record<keyof OfferForm, unknown>> = { ...fullBody(form) };
  for (const key of irrelevant(form)) delete body[key];
  for (const key of Object.keys(body) as (keyof OfferForm)[]) if (body[key] === null) delete body[key];
  return body as unknown as OfferForm;
}

const sameValue = (a: unknown, b: unknown) =>
  Array.isArray(a) && Array.isArray(b)
    ? a.length === b.length && [...a].sort().join() === [...b].sort().join()
    : a === b;

// PATCH /offers/:id/draft: only what changed from the saved draft (null clears an optional field; a store or
// organization list replaces the whole list).
export function changedBody(form: OfferFormState, saved: OfferFormState): Partial<OfferForm> {
  const next = fullBody(form);
  const before = fullBody(saved);
  const skip = new Set(irrelevant(form));
  const body: Partial<Record<keyof OfferForm, unknown>> = {};
  for (const key of Object.keys(next) as (keyof typeof next)[]) {
    if (skip.has(key)) continue;
    if (!sameValue(next[key], before[key])) body[key] = next[key];
  }
  // A new zone moves both dates' offsets, so they go with it.
  if ("timezone" in body) {
    body.startsAt = next.startsAt;
    body.endsAt = next.endsAt;
  }
  return body as Partial<OfferForm>;
}

// API field → form field, for the server's 400s.
export const FIELD_OF: Record<string, keyof OfferFormState> = {
  title: "title",
  shortDescription: "shortDescription",
  scope: "scope",
  productName: "productName",
  benefitType: "benefitType",
  benefitPercentBps: "benefitPercent",
  benefitAmountCents: "benefitAmount",
  fanBenefit: "fanBenefit",
  legalDisclosure: "legalDisclosure",
  exclusions: "exclusions",
  commissionRateBps: "commissionPercent",
  minimumPurchaseCents: "minimumPurchase",
  receiptWindowDays: "receiptWindowDays",
  maxApprovedClaims: "maxApprovedClaims",
  startsAt: "startDate",
  endsAt: "endDate",
  timezone: "timezone",
  sponsorLocationIds: "sponsorLocationIds",
  schoolIds: "schoolIds",
  associationIds: "schoolIds",
};
