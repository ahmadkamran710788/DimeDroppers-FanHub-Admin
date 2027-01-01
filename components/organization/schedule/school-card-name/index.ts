import { schoolInitials } from "@/utils/helper";
import type { SavedSchool } from "@/utils/types/school";

// The organisation's side of a game card: the short name the school saved (nickName, e.g. "TLAM"), else its
// initials as Figma names it ("Twin Lakes Academy Middle School" → "TLAM"), with the full name on hover. A full
// name doesn't fit the card's 80–106px name box.
export function schoolCardSide(school: SavedSchool | null): { name: string; title?: string } {
  const full = school?.name?.trim() || "My Team";
  const short = school?.nickName?.trim() || (school?.name?.trim() ? schoolInitials(full) : full);
  return short !== full ? { name: short, title: full } : { name: full };
}
