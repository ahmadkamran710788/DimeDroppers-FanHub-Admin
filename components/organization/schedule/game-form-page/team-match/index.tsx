import { CircleAlert } from "lucide-react";
import TeamAvatar from "@/components/common/team-avatar";
import type { TeamMatchState } from "@/components/organization/schedule/game-form-page/use-team-match";
import type { ResolvedScheduleTeam } from "@/utils/types/schedule";

interface TeamMatchProps {
  match: TeamMatchState;
}

const details = (team: ResolvedScheduleTeam) => [team.level, team.gender].filter(Boolean).join(" · ");

function TeamRow({ label, team }: { label: string; team: ResolvedScheduleTeam }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <TeamAvatar name={team.teamName} logo={team.logoUrl} size={40} className="size-10" />
      <div className="flex min-w-0 flex-col">
        <span className="text-xs leading-4 text-white/60">{label}</span>
        <span className="truncate text-base font-medium leading-6 text-white">{team.teamName}</span>
        {details(team) && <span className="truncate text-xs leading-4 text-white/60">{details(team)}</span>}
      </div>
    </div>
  );
}

// Under Game details when the opponent is an organisation on Fan Hub: the organiser's team and the opponent's
// team the game will be linked to, or the reason it can't be (the backend's message, e.g. "Several of your
// teams match this sport; add the level and gender").
export default function TeamMatch({ match }: TeamMatchProps) {
  if (match.state === "none") return null;
  return (
    <div role="status" className="flex flex-col gap-3 rounded-[12px] border border-white/10 bg-white/[0.04] p-4">
      <p className="text-sm font-medium leading-5 text-white">Team match</p>
      {match.state === "needs-sport" && (
        <p className="text-sm leading-5 text-white/70">Pick the sport to match your team with the opponent&apos;s.</p>
      )}
      {match.state === "loading" && <p className="text-sm leading-5 text-white/70">Matching the teams…</p>}
      {match.state === "error" && (
        <p className="flex items-start gap-2 text-sm leading-5 text-error">
          <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden />
          {match.message}
        </p>
      )}
      {match.state === "ok" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TeamRow label="Your team" team={match.teams.ownTeam} />
          <TeamRow label="Opponent team" team={match.teams.opponentTeam} />
        </div>
      )}
    </div>
  );
}
