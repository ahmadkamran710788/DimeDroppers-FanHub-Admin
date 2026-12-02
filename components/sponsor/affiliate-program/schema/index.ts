import * as yup from "yup";

// The Affiliate Program's business details, as the server checks them (FANHUB_MERCHANT_PROGRAM_FRONTEND.md §3.3).

const WEBSITE_PATTERN = /^https?:\/\/.+/i;

export const businessSchema = yup.object({
  legalName: yup
    .string()
    .trim()
    .required("Legal business name is required")
    .max(200, "Use 200 characters or fewer"),
  website: yup
    .string()
    .trim()
    .max(300, "Use 300 characters or fewer")
    .test("website", "Enter a valid website starting with http:// or https://", (v) => !v || WEBSITE_PATTERN.test(v)),
});

export const joinSchema = businessSchema.shape({
  accept: yup.boolean().oneOf([true], "Accept the agreement to join"),
});
