"use client";

import Checkbox from "@/components/common/checkbox";
import Loader from "@/components/common/loader";
import StatusPill from "@/components/common/status-pill";
import { gameDay, gameName, gameTime } from "@/components/organization/buy-tickets/data";
import { cn } from "@/utils/cn";
import { knownGender } from "@/utils/helper";
import type { TicketGame } from "@/utils/types/tickets";

// A game in the list; `ended` marks one that has started or is past (it can no longer sell), `takenBy` names the
// other active campaign it already sells through (a game has one at a time), and `blocked` is why it can't be picked
// in any other case (e.g. "Live").
export type PickerGame = TicketGame & {
  sports?: string | null;
  level?: string | null;
  gender?: string | null;
  location?: string | null;
  ended?: boolean;
  takenBy?: string;
  blocked?: string;
};

// Figma 10.3 "Game list": rows 12px top and bottom, 16px in, on a 4% fill over a 1px rule.
export const PICKER_ROW =
  "cursor-pointer w-full flex items-center gap-3 px-4 py-3 text-left bg-[#ffffff0a] shadow-[inset_0px_-1px_0px_0px_#ffffff33] enabled:hover:bg-[#ffffff14] transition-colors disabled:cursor-not-allowed";

// Why a game can't be picked, if it can't.
export const blockedReason = (g: PickerGame) => (g.takenBy ? `In ${g.takenBy}` : (g.blocked ?? null));

// "Thu, Jan 8 · 4:00 PM · Soccer · Girls": the venue's day and time, then the game's sport and team.
export const pickerDetails = (g: PickerGame, extra: (string | null | undefined)[] = []) =>
  [gameDay(g, false), gameTime(g, false), g.sports, knownGender(g.gender), ...extra].filter(Boolean).join(" · ");

interface SelectAllRowProps {
  // Games that can be picked.
  pickable: string[];
  selected: string[];
  // Every game listed, for "3 of 20 selected".
  total: number;
  onChange: (ids: string[]) => void;
}

// "Select all (20)" with "3 of 20 selected" at its end.
export function SelectAllRow({ pickable, selected, total, onChange }: SelectAllRowProps) {
  const all = pickable.length > 0 && pickable.every((id) => selected.includes(id));
  return (
    // A clickable row (ticks every game), not an action button.
    <button type="button" onClick={() => onChange(all ? [] : pickable)} disabled={pickable.length === 0} className={PICKER_ROW}>
      <Checkbox variant="light" checked={all} />
      <span className="flex-1 min-w-0 flex items-start justify-between gap-4">
        <span className="text-sm leading-5 text-white">{`Select all (${pickable.length})`}</span>
        <span className="text-sm leading-[19px] text-[#ffffff99] whitespace-nowrap">{`${selected.length} of ${total} selected`}</span>
      </span>
    </button>
  );
}

interface GameRowProps {
  game: PickerGame;
  name: string;
  details: string;
  checked: boolean;
  onToggle: () => void;
}

// One game: its box, name and details, and why it can't be picked.
export function GameRow({ game, name, details, checked, onToggle }: GameRowProps) {
  const reason = blockedReason(game);
  return (
    // A clickable row (ticks the game), not an action button.
    <button type="button" onClick={onToggle} disabled={!!reason} className={PICKER_ROW}>
      <Checkbox variant="light" checked={checked} className={cn(reason && "opacity-40")} />
      <span className={cn("flex-1 min-w-0 flex flex-col gap-1", reason && "opacity-60")}>
        <span className="text-base font-semibold leading-6 text-white sm:truncate">{name}</span>
        <span className="text-sm leading-[19px] text-[#ffffff99] sm:truncate">{details}</span>
      </span>
      {/* A long campaign name ends in "…" inside the chip. */}
      {reason && (
        <span title={reason} className="max-w-[45%] min-w-0 flex">
          <StatusPill label={reason} color="bg-[#ffffff1a]" textClassName="min-w-0 truncate text-sm leading-4 text-[#cccccc]" className="max-w-full" />
        </span>
      )}
      {!reason && game.ended && <StatusPill label="Ended" color="bg-[#ffffff1f]" textClassName="text-sm leading-4 text-[#ffffffb3]" />}
    </button>
  );
}

interface GamePickerProps {
  games: PickerGame[];
  loading: boolean;
  selected: string[];
  onChange: (ids: string[]) => void;
}

// Figma 10.3 / 10.4 "Card · Games": the games a campaign sells tickets for. Games of another campaign show but can't
// be picked, so "Select all" covers the rest.
export default function GamePicker({ games, loading, selected, onChange }: GamePickerProps) {
  if (loading) return <Loader className="mx-auto my-4" />;
  if (games.length === 0) return <p className="text-sm leading-5 text-[#ffffff99]">No upcoming games on your schedule.</p>;

  const pickable = games.filter((g) => !blockedReason(g)).map((g) => g.id);
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  return (
    <div className="flex flex-col">
      <SelectAllRow pickable={pickable} selected={selected} total={games.length} onChange={onChange} />
      {games.map((g) => (
        <GameRow
          key={g.id}
          game={g}
          name={gameName(g)}
          details={pickerDetails(g)}
          checked={selected.includes(g.id)}
          onToggle={() => toggle(g.id)}
        />
      ))}
    </div>
  );
}
