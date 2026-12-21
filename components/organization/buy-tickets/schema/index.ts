import * as yup from "yup";

// One ticket: title, description, amount (a leading "$" is fine) and tickets per game.
export const ticketTypeSchema = yup.object({
  title: yup.string().trim().required("Ticket title is required").max(120, "Keep the title under 120 characters"),
  description: yup.string().trim().max(300, "Keep the description under 300 characters"),
  amount: yup
    .string()
    .trim()
    .required("Amount is required")
    .matches(/^\$?\d+(\.\d{1,2})?$/, "Enter an amount like 10 or 12.50"),
  tickets: yup.number().integer().min(1, "At least 1 ticket").required(),
});

// Create campaign (Figma 10.3): the campaign name and 1 to 20 ticket types.
export const campaignSchema = yup.object({
  title: yup.string().trim().required("Campaign name is required").max(200, "Keep the title under 200 characters"),
  types: yup.array().of(ticketTypeSchema).min(1, "Add at least one ticket").max(20, "A campaign can have up to 20 tickets"),
});

// Edit campaign (Figma 10.4): only the name is typed; its tickets show read-only.
export const campaignNameSchema = yup.object({
  title: yup.string().trim().required("Campaign name is required").max(200, "Keep the title under 200 characters"),
});
