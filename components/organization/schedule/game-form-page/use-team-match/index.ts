"use client";

import { useEffect, useState } from "react";
import { resolveTeams, type TeamMatch } from "@/components/organization/schedule/game-form-page/opponent-data";

// Wait this long after the sport, level or gender changes before asking.
const MATCH_DELAY = 200;

export type TeamMatchState =
  // The opponent is free text: nothing to match.
  | { state: "none" }
  // An organisation is picked but the sport isn't yet; the backend needs it to find the teams.
  | { state: "needs-sport" }
  | { state: "loading" }
  | TeamMatch;

interface MatchInput {
  opponentSchoolId: string | null;
  sports: string;
  level: string;
  gender: string;
}

// The two teams the game will be mapped to, asked again whenever the picked organisation, sport, level or
// gender changes, so the organiser sees the match (or why there isn't one) before saving.
export default function useTeamMatch({ opponentSchoolId, sports, level, gender }: MatchInput): TeamMatchState {
  const key = opponentSchoolId && sports ? JSON.stringify([opponentSchoolId, sports, level, gender]) : null;
  // The answer, with the values it was asked for; a newer key means it's out of date (still loading).
  const [result, setResult] = useState<{ key: string; match: TeamMatch } | null>(null);

  useEffect(() => {
    if (!key || !opponentSchoolId) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      resolveTeams({ opponentSchoolId, sports, level, gender }, controller.signal)
        .then((match) => setResult({ key, match }))
        .catch(() => {
          if (controller.signal.aborted) return;
          setResult({ key, match: { state: "error", message: "The teams couldn't be matched. Try again." } });
        });
    }, MATCH_DELAY);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, opponentSchoolId, sports, level, gender]);

  if (!opponentSchoolId) return { state: "none" };
  if (!key) return { state: "needs-sport" };
  if (result?.key !== key) return { state: "loading" };
  return result.match;
}
