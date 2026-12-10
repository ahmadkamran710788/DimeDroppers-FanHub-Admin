import type { Tone } from "@/components/sponsor/affiliate-program/styles";
import type { CardScheme, MidStatus, SaveMidsBody, StoreMid, StoreVerificationStatus } from "@/utils/types/affiliate-program";

// The Stores tab's card-linked setup: merchant IDs and the test purchase (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §4).

export const VERIFICATION_TONE: Record<StoreVerificationStatus, Tone> = {
  NO_MIDS: "grey",
  MIDS_PENDING: "amber",
  MID_REJECTED: "red",
  AWAITING_TEST_PURCHASE: "amber",
  VERIFIED: "green",
};

export const MID_TONE: Record<MidStatus, Tone> = { SUBMITTED: "amber", ONBOARDED: "green", REJECTED: "red" };

export const SCHEME_ORDER: CardScheme[] = ["VISA", "MASTERCARD", "AMEX"];

// Where the merchant finds their merchant IDs (§4.1), shown with the form.
export const MID_HELP =
  "Your merchant IDs (MIDs) come from your card processor, not from Dime. Find them on your monthly processing statement or in your processor's dashboard (Square, Clover, Toast, Stripe, your bank…). Each store usually has its own. If you are not sure, ask your processor for the Visa Merchant ID (VMID), the Mastercard Merchant ID and Location ID, and the American Express SE number for each location. You only need the schemes you accept.";

// The test purchase that verifies a store (§4.4), shown while it waits for one.
export const TEST_PURCHASE_STEPS = [
  "In the Fan Hub app, link a Visa, Mastercard or American Express card (Profile → Linked cards).",
  "Buy anything at this store with that card, any amount.",
  "This store shows Verified within a few minutes of the payment. If it does not after a day, check the merchant IDs with your processor.",
];

// The merchant ID form as typed. "" = not set.
export interface MidsFormState {
  visaVmid: string;
  visaStoreId: string;
  mastercardMid: string;
  mastercardLocationId: string;
  amexSeNumber: string;
}

const find = (mids: StoreMid[], scheme: CardScheme) => mids.find((m) => m.scheme === scheme);

// A store's saved merchant IDs as the form shows them.
export function midsFormOf(mids: StoreMid[]): MidsFormState {
  const visa = find(mids, "VISA");
  const mastercard = find(mids, "MASTERCARD");
  const amex = find(mids, "AMEX");
  return {
    visaVmid: visa?.mid ?? "",
    visaStoreId: visa?.schemeLocationId ?? "",
    mastercardMid: mastercard?.mid ?? "",
    mastercardLocationId: mastercard?.schemeLocationId ?? "",
    amexSeNumber: amex?.mid ?? "",
  };
}

// PUT /locations/:id/mids: only the schemes that changed from the saved ones; a scheme emptied that had an ID is
// sent as null (removes it). Assumes the form passed the schema. {} when nothing changed.
export function midsBody(form: MidsFormState, saved: MidsFormState): SaveMidsBody {
  const t = (value: string) => value.trim();
  const body: SaveMidsBody = {};

  const visa = { vmid: t(form.visaVmid), storeId: t(form.visaStoreId) || null };
  if (visa.vmid !== saved.visaVmid || (visa.storeId ?? "") !== saved.visaStoreId)
    body.visa = visa.vmid ? visa : saved.visaVmid ? null : undefined;

  const mastercard = { mid: t(form.mastercardMid), locationId: t(form.mastercardLocationId) };
  if (mastercard.mid !== saved.mastercardMid || mastercard.locationId !== saved.mastercardLocationId)
    body.mastercard = mastercard.mid ? mastercard : saved.mastercardMid ? null : undefined;

  const seNumber = t(form.amexSeNumber);
  if (seNumber !== saved.amexSeNumber) body.amex = seNumber ? { seNumber } : saved.amexSeNumber ? null : undefined;

  // Schemes left out (undefined) are not sent at all.
  for (const key of Object.keys(body) as (keyof SaveMidsBody)[]) if (body[key] === undefined) delete body[key];
  return body;
}

// The API's error paths ("visa.vmid", "mastercard.locationId", …) → form fields.
export const MID_FIELD_OF: Record<string, keyof MidsFormState> = {
  "visa.vmid": "visaVmid",
  "visa.storeId": "visaStoreId",
  "mastercard.mid": "mastercardMid",
  "mastercard.locationId": "mastercardLocationId",
  "amex.seNumber": "amexSeNumber",
};
