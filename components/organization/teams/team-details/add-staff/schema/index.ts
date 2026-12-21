import * as yup from "yup";

// Add staff member (Figma 3.9).
export const addStaffPageSchema = yup.object({
  firstName: yup.string().trim().required("First name is required"),
  lastName: yup.string().trim().required("Last name is required"),
  email: yup.string().trim().required("Email is required").email("Enter a valid email address"),
  phone: yup
    .string()
    .test("is-complete", "Enter a 10-digit phone number", (v) => !v || v.replace(/\D/g, "").length === 10),
  role: yup.string().required("Choose a role"),
});
