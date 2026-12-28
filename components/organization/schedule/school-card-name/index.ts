import type { SavedSchool } from "@/utils/types/school";
import { schoolInitials } from "@/utils/helper";

// The organisation's side of a game card: its short name (nickName) when it has one, else its initials as Figma
// writes them ("TLAM"), with the full name on hover.
export function schoolCardSide(school: SavedSchool | null): { name: string; title?: string } {
  const full = school?.name?.trim() || "My Team";
  const short = school?.nickName?.trim() || schoolInitials(full);
  return short === full ? { name: full } : { name: short, title: full };
}
