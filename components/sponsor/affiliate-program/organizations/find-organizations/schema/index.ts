import * as yup from "yup";
import { TEXT_MAX } from "@/components/sponsor/affiliate-program/organizations/find-organizations/data";

// Find organizations: everything is optional; the name and the place keep to the API's length.
export const affiliateOrgSearchSchema = yup.object({
  name: yup.string().trim().max(TEXT_MAX, `At most ${TEXT_MAX} characters`),
  place: yup.string().trim().max(TEXT_MAX, `At most ${TEXT_MAX} characters`),
});
