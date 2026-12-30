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

// Edit staff member: an entry may have no last name (the API takes null).
export const editStaffPageSchema = addStaffPageSchema.shape({
  lastName: yup.string().trim().max(100, "Up to 100 characters"),
});

// Editing an imported entry (role OTHER, e.g. "Statistician"): keeping its title (no role picked) is allowed.
export const editImportedStaffPageSchema = editStaffPageSchema.shape({ role: yup.string() });
