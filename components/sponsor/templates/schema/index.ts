import * as yup from "yup";

const hex = (name: string) => yup.string().required(`Choose the ${name} colour`).matches(/^#[0-9A-Fa-f]{6}$/, `Enter the ${name} colour as #RRGGBB`);

// The sponsor's six fields on a template (the backend's sponsorDesignUpdateSchema): a name of 1–38 characters
// and four colours. The logo is picked from a list, so it needs no rule here.
export const sponsorDesignSchema = yup.object({
  sponsorName: yup.string().trim().required("Enter the name to show").max(38, "Keep the name to 38 characters"),
  accent: hex("accent"),
  ink: hex("text"),
  base: hex("background"),
  button: hex("button"),
});
