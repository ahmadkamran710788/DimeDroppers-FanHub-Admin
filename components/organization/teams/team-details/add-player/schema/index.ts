import * as yup from "yup";

// Add player (Figma 3.8): the player and their parent / guardian, whose name and email are required (starred in
// Figma). Same limits as the roster API (POST / PATCH /fanhub/org/roster/teams/:id/players).
export const addPlayerPageSchema = yup.object({
  firstName: yup.string().trim().required("First name is required").max(100, "Up to 100 characters"),
  lastName: yup.string().trim().required("Last name is required").max(100, "Up to 100 characters"),
  number: yup.string().trim().required("Jersey number is required").max(10, "Up to 10 characters"),
  position: yup.string().trim().max(50, "Up to 50 characters"),
  grade: yup.string().required("Grade is required"),
  classOf: yup.string(),
  relationship: yup.string(),
  parentName: yup.string().trim().required("Parent name is required").max(100, "Up to 100 characters"),
  parentEmail: yup.string().trim().required("Parent email is required").email("Enter a valid email address"),
  parentPhone: yup
    .string()
    .test("is-complete", "Enter a 10-digit phone number", (v) => !v || v.replace(/\D/g, "").length === 10),
});

// Edit player: only the first name is required (older entries may have no last name, number or grade), and the
// player's own email and phone take the parent's place (parents are edited on the Parents tab).
export const editPlayerPageSchema = yup.object({
  firstName: yup.string().trim().required("First name is required").max(100, "Up to 100 characters"),
  lastName: yup.string().trim().max(100, "Up to 100 characters"),
  number: yup.string().trim().max(10, "Up to 10 characters"),
  position: yup.string().trim().max(50, "Up to 50 characters"),
  grade: yup.string(),
  classOf: yup.string(),
  email: yup.string().trim().email("Enter a valid email address"),
  phone: yup
    .string()
    .test("is-complete", "Enter a 10-digit phone number", (v) => !v || v.replace(/\D/g, "").length === 10),
});
