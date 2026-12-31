import * as yup from "yup";
import {
  DESCRIPTION_MAX,
  DETAIL_NUMBER_MAX,
  DETAIL_TEXT_MAX,
  TITLE_MAX,
  WHY_MAX,
} from "@/components/organization/fundable-needs/data";
import { dollars, dollarsToCents } from "@/utils/needs";
import type { NeedField, NeedScope } from "@/utils/types/needs";

interface NeedSchemaOptions {
  // EVENT: a tournament picks an event; SCHOOL: a school picks the day its need ends.
  scope: NeedScope;
  // Editing: only the name, the texts and the goal can change.
  editing: boolean;
  // The chosen category has subcategories to pick from, so one is needed.
  hasSubcategories: boolean;
  // The chosen subcategory's own fields.
  detailFields: NeedField[];
  goalMinCents: number;
  goalMaxCents: number;
  // A school's end-date limits (YYYY-MM-DD) from the options.
  endDateRange?: { min: string; max: string } | null;
  // Editing: the goal can't go below what sponsors have already given.
  raisedCents?: number;
}

// One of the subcategory's fields, as typed; empty is always fine.
function detailRule({ label, type }: NeedField, moneyMaxCents: number) {
  if (type === "NUMBER") {
    return yup
      .string()
      .test(
        "number",
        `${label} can be at most ${DETAIL_NUMBER_MAX.toLocaleString("en-US")}.`,
        (v) => !v || Number(v) <= DETAIL_NUMBER_MAX
      );
  }
  if (type === "MONEY") {
    return yup
      .string()
      .test("amount", `${label} must be an amount.`, (v) => !v || !Number.isNaN(dollarsToCents(v)))
      .test("max", `${label} can be at most ${dollars(moneyMaxCents)}.`, (v) => !v || !(dollarsToCents(v) > moneyMaxCents));
  }
  // A date comes from the picker, so it is always valid.
  return type === "TEXT"
    ? yup.string().trim().max(DETAIL_TEXT_MAX, `${label} can be at most ${DETAIL_TEXT_MAX} characters.`)
    : yup.string();
}

// Create / edit a need, with the API's rules. The keys match the API's field names, so a 400 from the
// backend lands on the same fields.
export const needSchema = ({
  scope,
  editing,
  hasSubcategories,
  detailFields,
  goalMinCents,
  goalMaxCents,
  endDateRange,
  raisedCents = 0,
}: NeedSchemaOptions) => {
  const floor = Math.max(goalMinCents, raisedCents);
  // YYYY-MM-DD strings sort as dates.
  const endDate = yup
    .string()
    .required("Choose the date this need ends.")
    .test("not-past", "The end date cannot be in the past.", (d) => !endDateRange || !d || d >= endDateRange.min)
    .test("not-too-far", "The end date can be at most 365 days from today.", (d) => !endDateRange || !d || d <= endDateRange.max);
  return yup.object({
    categoryCode: editing ? yup.string() : yup.string().required("Choose what kind of need this is."),
    subcategoryCode: !editing && hasSubcategories ? yup.string().required("Choose a subcategory.") : yup.string(),
    // Errors land on "details.<key>".
    details: yup.object(Object.fromEntries(detailFields.map((f) => [f.key, detailRule(f, goalMaxCents)]))),
    eventId:
      !editing && scope === "EVENT" ? yup.string().required("Choose the event this need is for.") : yup.string(),
    endDate: !editing && scope === "SCHOOL" ? endDate : yup.string(),
    title: yup
      .string()
      .trim()
      .required("Give the need a name sponsors will understand.")
      .max(TITLE_MAX, `Keep the name to ${TITLE_MAX} characters.`),
    description: yup
      .string()
      .trim()
      .required("Say what this need pays for.")
      .max(DESCRIPTION_MAX, `Keep it to ${DESCRIPTION_MAX.toLocaleString("en-US")} characters.`),
    whyItMatters: yup.string().trim().max(WHY_MAX, `Keep it to ${WHY_MAX.toLocaleString("en-US")} characters.`),
    goalCents: yup
      .number()
      .typeError("Enter the goal amount.")
      .required("Enter the goal amount.")
      .min(
        floor,
        raisedCents > goalMinCents
          ? `The goal can't be lower than the ${dollars(raisedCents)} already raised.`
          : `The goal must be at least ${dollars(goalMinCents)}.`
      )
      .max(goalMaxCents, `The goal can be at most ${dollars(goalMaxCents)}.`),
  });
};
