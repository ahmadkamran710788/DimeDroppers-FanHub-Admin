import type { SavedSchool } from "@/utils/types/school";

// The organisation's side of a game card: the short name the school saved (nickName, e.g. "TLAM") with the full
// name on hover, else the full name. The card clamps a long name to two lines.
export function schoolCardSide(school: SavedSchool | null): { name: string; title?: string } {
  const full = school?.name?.trim() || "My Team";
  const short = school?.nickName?.trim();
  return short && short !== full ? { name: short, title: full } : { name: full };
}
