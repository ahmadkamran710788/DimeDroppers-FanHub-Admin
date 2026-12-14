import * as yup from "yup";

// A store's merchant IDs, checked as the server checks them (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §4.3), with
// its messages. Every scheme is optional; one left empty is not sent (or removed when it was saved before).

const DIGITS_6_12 = /^\d{6,12}$/;
const DIGITS_8_10 = /^\d{8,10}$/;
const DIGITS_10 = /^\d{10}$/;
const ALNUM_20 = /^[A-Za-z0-9]{1,20}$/;

const filled = (value: string | undefined) => Boolean(value?.trim());
const fits = (pattern: RegExp) => (value: string | undefined) => !filled(value) || pattern.test(value!.trim());

export const midsSchema = yup.object({
  visaVmid: yup
    .string()
    .test("format", "A Visa merchant ID (VMID) has 6 to 12 digits", fits(DIGITS_6_12))
    .test("needed", "Enter the Visa merchant ID (VMID) for this store ID", function (vmid) {
      return filled(vmid) || !filled(this.parent.visaStoreId);
    }),
  visaStoreId: yup.string().test("format", "A Visa store ID (VSID) has 8 to 10 digits", fits(DIGITS_8_10)),
  mastercardMid: yup
    .string()
    .test("format", "Letters and digits only, 20 at most", fits(ALNUM_20))
    .test("pair", "Enter the Mastercard merchant ID too", function (mid) {
      return filled(mid) || !filled(this.parent.mastercardLocationId);
    }),
  mastercardLocationId: yup
    .string()
    .test("format", "Letters and digits only, 20 at most", fits(ALNUM_20))
    .test("pair", "Enter the Mastercard location ID too", function (locationId) {
      return filled(locationId) || !filled(this.parent.mastercardMid);
    }),
  amexSeNumber: yup.string().test("format", "An American Express SE number has 10 digits", fits(DIGITS_10)),
});
