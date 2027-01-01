import type { GameRecapDetail } from "@/utils/types/game-detail";
import type { ScheduleItem } from "@/utils/types/schedule";

export type GameOutcome = "W" | "L" | "T";

export interface TeamResult {
  // "W 52–48": the outcome, then the team's score first.
  label: string;
  outcome: GameOutcome | null;
}

// The two sides' scores in a game-detail answer (recap or insights).
export type GameSides = Pick<GameRecapDetail, "Home" | "Away">;

const fromScores = (ours: number, theirs: number, outcome?: GameOutcome): TeamResult => {
  const won = outcome ?? (ours > theirs ? "W" : ours < theirs ? "L" : "T");
  return { label: `${won} ${ours}–${theirs}`, outcome: won };
};

// A game's result from the team's side. "W 52-48" / "L 38-47" already put the school's score first; a bare "52-48"
// is home-away, so an away game's is turned round. Any other text is shown as it is. A game scored in Fan Hub often
// has no schedule result: then the game-detail answer's Home / Away scores stand in, once the card has it.
export function teamResult(g: ScheduleItem, sides?: GameSides | null): TeamResult | null {
  const away = g.homeAway === "away";
  if (!g.result) {
    const [home, visitor] = [sides?.Home.Score, sides?.Away.Score];
    // 0–0 is what the API sends for a game nobody scored, not a result.
    if (home == null || visitor == null || (home === 0 && visitor === 0)) return null;
    return away ? fromScores(visitor, home) : fromScores(home, visitor);
  }
  const m = g.result.match(/^\s*([WLT])?\s*(\d+)\s*[-–]\s*(\d+)/i);
  if (!m) return { label: g.result, outcome: null };
  const [a, b] = [Number(m[2]), Number(m[3])];
  if (m[1]) return fromScores(a, b, m[1].toUpperCase() as GameOutcome);
  return away ? fromScores(b, a) : fromScores(a, b);
}

// A game that was played and scored, so it can have a recap and insights.
export const isPlayed = (g: ScheduleItem) => !!g.result || g.matchStatus === "final" || g.status === "final";

// "vs Sparks" at home (or on a neutral court), "at Ballers" away, as on the Schedule tab.
export const opponentLine = (g: ScheduleItem) => `${g.homeAway === "away" ? "at" : "vs"} ${g.opponent || "TBD"}`;
