"use client";

import { Clock, MapPin } from "lucide-react";
import Button from "@/components/common/button";
import TeamAvatar from "@/components/common/team-avatar";
import type { GameSide, GameSummary } from "@/components/organization/fanhub-ai/game-summary";
import StatusChip from "@/components/organization/fanhub-ai/status-chip";

interface GameCardProps {
  game: GameSummary;
  // Set on the newest reply: a missing official gets a button that asks the agent to assign one.
  onAsk?: (text: string) => void;
}

// Buttons per card, so a game with every official missing doesn't get a wall of them.
const MAX_ACTIONS = 2;

function Side({ side }: { side: GameSide }) {
  return (
    <span className="w-[84px] shrink-0 @max-[360px]:w-auto @max-[360px]:min-w-0 @max-[360px]:flex-1 flex flex-col items-center gap-1.5 text-center">
      <TeamAvatar name={side.name} logo={side.logo} size={44} className="size-11 border border-white/15" />
      <span className="text-xs @max-[240px]:text-[11px] font-semibold leading-tight text-white break-words @max-[360px]:max-w-full">{side.name}</span>
    </span>
  );
}

// One game of a list: a date badge, the two sides (logos, or their initials), the time and place, who keeps the
// score and films it, and buttons for the officials it still needs (none once it's been played). In a narrow card (a
// phone's chat) the date is a line over the two sides, the score a line under them, and long names wrap.
export default function GameCard({ game, onAsk }: GameCardProps) {
  // A game that's over (or cancelled) gets no officials.
  const missing = game.over ? [] : game.staff.filter((s) => !s.name).slice(0, MAX_ACTIONS);
  const when = [game.dayLabel, game.time].filter(Boolean).join(", ");

  return (
    <article className="@container min-w-0 rounded-[12px] border border-white/10 bg-black/25 overflow-hidden flex flex-col">
      {(game.details.length > 0 || game.status) && (
        <header className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/[0.08] @max-[360px]:flex-col @max-[360px]:items-start">
          <span className="min-w-0 flex flex-wrap gap-1.5">
            {game.details.slice(0, 2).map((d) => (
              <span key={d} className="rounded-full border border-white/15 bg-white/[0.08] px-2 py-0.5 text-[11px] font-medium text-white/80">
                {d}
              </span>
            ))}
          </span>
          {game.status && <StatusChip status={game.status} />}
        </header>
      )}

      <div className="flex items-center gap-3.5 px-3.5 pt-4 pb-3 @max-[360px]:flex-col @max-[360px]:items-stretch">
        {game.badge && (
          <span className="w-[54px] shrink-0 rounded-[10px] border border-[#8b6dff]/40 bg-[#8b6dff]/15 py-1.5 flex flex-col items-center @max-[360px]:w-auto @max-[360px]:flex-row @max-[360px]:justify-center @max-[360px]:gap-1.5 @max-[360px]:py-1">
            <span className="text-[11px] font-semibold text-[#d9ccff]">{game.badge.weekday}</span>
            <span className="text-[22px] @max-[360px]:text-base font-bold leading-tight text-white">{game.badge.day}</span>
            <span className="text-[11px] font-semibold text-white/60">{game.badge.month}</span>
          </span>
        )}
        <div className="flex-1 min-w-0 flex items-center justify-between gap-1.5 @max-[360px]:flex-wrap @max-[360px]:gap-x-1">
          <Side side={game.left} />
          <span className={game.score ? "text-base font-bold text-white tabular-nums @max-[360px]:order-last @max-[360px]:w-full @max-[360px]:text-center" : "text-xs font-bold text-white/60"}>
            {game.score ?? game.joiner.toUpperCase()}
          </span>
          <Side side={game.right} />
        </div>
      </div>

      {(game.time || game.place) && (
        <div className="flex flex-wrap gap-x-3.5 gap-y-1 px-3.5 pb-3 text-xs text-white/65">
          {game.time && (
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              {game.time}
            </span>
          )}
          {game.place && (
            <span className="flex items-center gap-1.5 min-w-0">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="break-words">{game.place}</span>
            </span>
          )}
        </div>
      )}

      {game.staff.length > 0 && (
        <dl className="mx-3.5 py-2.5 border-t border-white/[0.08] flex flex-col gap-2 text-xs">
          {game.staff.map((s) => (
            <div key={s.label} className="flex items-center justify-between gap-3">
              <dt className="text-white/65">{s.label}</dt>
              <dd className="@max-[360px]:min-w-0 @max-[360px]:text-right">
                <StatusChip status={s.name ? "active" : "pending"} label={s.name ?? "Not assigned"} className="@max-[360px]:h-auto @max-[360px]:min-h-5 @max-[360px]:max-w-full @max-[360px]:whitespace-normal" />
              </dd>
            </div>
          ))}
        </dl>
      )}

      {onAsk && missing.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-2 px-3.5 py-3 border-t border-white/[0.08]">
          {missing.map((s) => (
            <Button
              key={s.label}
              size="sm"
              variant="outline"
              label={`Assign ${s.role}`}
              onClick={() => onAsk(`Assign a ${s.role} to ${game.title}${when ? ` on ${when}` : ""}`)}
              className="h-8 px-3 text-xs"
            />
          ))}
        </div>
      )}
    </article>
  );
}
