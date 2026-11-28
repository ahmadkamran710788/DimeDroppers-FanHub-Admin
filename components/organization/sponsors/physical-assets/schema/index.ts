import * as yup from "yup";

export const CHANGE_NOTE_MAX = 500;

// What the organisation asks the sponsor to fix in their artwork.
export const changeNoteSchema = yup.object({
  note: yup
    .string()
    .trim()
    .required("Say what the sponsor should fix.")
    .max(CHANGE_NOTE_MAX, `Keep it under ${CHANGE_NOTE_MAX} characters.`),
});
