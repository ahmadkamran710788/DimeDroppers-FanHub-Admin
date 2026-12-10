import * as yup from "yup";
import type { OfferOptions } from "@/utils/types/affiliate-program";

// The offer form's rules, as the server checks them (FANHUB_MERCHANT_OFFERS_FRONTEND.md §3.2), with the limits
// and rate band the server sends. Stores and organizations may be empty in a draft; publishing checks them.
// The percent and amount are the fan's cashback (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §5).

const MONEY = /^\d+(\.\d{1,2})?$/;
const WHOLE = /^\d+$/;
const PERCENT = /^\d+(\.\d{1,2})?$/;

export function offerSchema(options: OfferOptions) {
  const { limits, rateBand } = options;
  const minRate = rateBand.minBps / 100;
  const maxRate = rateBand.maxBps / 100;
  const max = (n: number) => `Use ${n} characters or fewer`;

  return yup.object({
    title: yup.string().trim().required("Give the offer a title").max(limits.titleMax, max(limits.titleMax)),
    shortDescription: yup.string().max(limits.shortDescriptionMax, max(limits.shortDescriptionMax)),
    benefitPercent: yup.string().when("benefitType", {
      is: "PERCENT_OFF",
      then: (s) =>
        s
          .required("Enter the percent back")
          .matches(PERCENT, "Enter a number, e.g. 10")
          .test("range", "Enter a percent between 0.01 and 100", (v) => Number(v) > 0 && Number(v) <= 100),
    }),
    benefitAmount: yup.string().when("benefitType", {
      is: "AMOUNT_OFF",
      then: (s) =>
        s
          .required("Enter the amount back")
          .matches(MONEY, "Enter an amount, e.g. 5.00")
          .test("positive", "Enter more than $0", (v) => Number(v) > 0),
    }),
    fanBenefit: yup.string().when("benefitType", {
      is: "OTHER",
      then: (s) => s.trim().required("Describe what fans get").max(limits.fanBenefitMax, max(limits.fanBenefitMax)),
    }),
    legalDisclosure: yup.string().max(limits.legalDisclosureMax, max(limits.legalDisclosureMax)),
    exclusions: yup.string().max(limits.exclusionsMax, max(limits.exclusionsMax)),
    commissionPercent: yup
      .string()
      .required("Enter your commission")
      .matches(PERCENT, "Enter a number, e.g. 8")
      .test("band", `Choose between ${minRate}% and ${maxRate}%`, (v) => Number(v) >= minRate && Number(v) <= maxRate),
    minimumPurchase: yup
      .string()
      .test("money", "Enter an amount, e.g. 20.00", (v) => !v || MONEY.test(v.trim())),
    maxApprovedClaims: yup
      .string()
      .test("count", "Enter a whole number of 1 or more", (v) => !v || (WHOLE.test(v.trim()) && Number(v) >= 1)),
    startDate: yup.string().required("Pick a start date"),
    startTime: yup.string().required("Pick a start time"),
    endDate: yup
      .string()
      .test("after", "The end must be after the start", function (endDate) {
        const { startDate, startTime, endTime } = this.parent;
        if (!endDate || !startDate) return true;
        return `${endDate}T${endTime || "23:59"}` > `${startDate}T${startTime || "00:00"}`;
      }),
    timezone: yup.string().required("Pick a time zone"),
    sponsorLocationIds: yup.array().max(limits.locationsPerOfferMax, `Up to ${limits.locationsPerOfferMax} stores`),
    schoolIds: yup
      .array()
      .max(limits.organizationsPerOfferMax, `Up to ${limits.organizationsPerOfferMax} organizations`),
  });
}
