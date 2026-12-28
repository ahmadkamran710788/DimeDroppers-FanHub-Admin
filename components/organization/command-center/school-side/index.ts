import type { LiveGame, LiveGameSide } from "@/utils/types/command-center";
import type { SavedSchool } from "@/utils/types/school";

// The organisation's own side of a live game: its logo is the school's (signed links of one file differ only in
// their query), or its name starts with the school's.
const fileOf = (url: string) => url.split("?")[0];
const norm = (name: string) => name.trim().toLowerCase();

export function isSchoolSide(side: LiveGameSide | null, school: SavedSchool | null): boolean {
  if (!side || !school) return false;
  if (side.logoUrl && school.logoUrl && fileOf(side.logoUrl) === fileOf(school.logoUrl)) return true;
  return !!side.name && !!school.name && norm(side.name).startsWith(norm(school.name));
}

// Which side the school plays, if either (a tournament game has neither).
export function schoolSideOf(game: LiveGame, school: SavedSchool | null): "home" | "away" | null {
  if (isSchoolSide(game.home, school)) return "home";
  if (isSchoolSide(game.away, school)) return "away";
  return null;
}
