// Choices and rules for the roster's player and parent fields (backend items 3.8 and 3.9), shared by Add player,
// Edit player, Invite / Edit parent and the Players / Parents tabs.

const ordinal = (n: number) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;

// Grade 6 to 12, sent as the number ("9").
export const GRADE_OPTIONS = [6, 7, 8, 9, 10, 11, 12].map((g) => ({ label: `${ordinal(g)} Grade`, value: String(g) }));

// "9th Grade" for 9; null for none.
export const gradeLabel = (grade: number | null | undefined) => (grade ? `${ordinal(grade)} Grade` : null);

// Class of: this year to 8 years ahead, as the API allows.
export const classOfOptions = () => {
  const year = new Date().getFullYear();
  return Array.from({ length: 9 }, (_, i) => ({ label: String(year + i), value: String(year + i) }));
};

// A saved value outside the list (e.g. a class year from an earlier year) still shows as an option.
export const withSaved = (options: { label: string; value: string }[], saved: string) =>
  saved && !options.some((o) => o.value === saved) ? [{ label: saved, value: saved }, ...options] : options;

export type ParentRelationship = "MOTHER" | "FATHER" | "GUARDIAN" | "OTHER";

export const RELATIONSHIP_LABEL: Record<ParentRelationship, string> = {
  MOTHER: "Mother",
  FATHER: "Father",
  GUARDIAN: "Guardian",
  OTHER: "Other",
};

export const RELATIONSHIP_OPTIONS = (Object.keys(RELATIONSHIP_LABEL) as ParentRelationship[]).map((value) => ({
  label: RELATIONSHIP_LABEL[value],
  value,
}));

// Player photo: PNG, JPG or WEBP, at most 5 MB (the API refuses anything else).
export const PLAYER_PHOTO_ACCEPT = ".png,.jpg,.jpeg,.webp";
const PLAYER_PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const PLAYER_PHOTO_MAX_BYTES = 5 * 1024 * 1024;

// The reason a picked photo can't be sent, or null when it can.
export function playerPhotoError(file: File) {
  if (!PLAYER_PHOTO_TYPES.includes(file.type)) return "Player photo must be a PNG, JPG or WEBP image";
  if (file.size > PLAYER_PHOTO_MAX_BYTES) return "Player photo must be 5 MB or smaller";
  return null;
}

// The Add / Edit player body: JSON, or multipart when a photo goes with it (every other field as text, null as "").
// Pass MULTIPART as the headers with a multipart body, so apiCall doesn't turn it into JSON.
export function playerBody(fields: Record<string, string | number | boolean | null>, photo: File | null) {
  if (!photo) return fields as Record<string, unknown>;
  const fd = new FormData();
  Object.entries(fields).forEach(([key, value]) => fd.append(key, value === null ? "" : String(value)));
  fd.append("photo", photo);
  return fd as unknown as Record<string, unknown>;
}

// The Remove Player dialog's message (Players tab and Edit player).
export function removePlayerMessage(p: { name: string; invitationStatus: string }) {
  if (p.invitationStatus === "ACTIVE") {
    return `${p.name} will be removed from the roster and lose player access to this team in the Fan Hub app.`;
  }
  return `${p.name} will be removed from the roster${p.invitationStatus === "INVITED" ? " and their pending invitation withdrawn" : ""}.`;
}

export const MULTIPART = { "Content-Type": "multipart/form-data" };
