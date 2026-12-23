"use client";

import Select from "@/components/common/select";
import { WIZARD_LABEL } from "@/components/organization/recognition/add-recognition/wizard-card";
import EventSelect from "@/components/organization/event-select";
import type { MediaGame } from "@/components/organization/media/data";
import { useOrgGames } from "@/components/organization/media/use-org-games";
import { cn } from "@/utils/cn";

interface GameFieldProps {
  gameId: string;
  onGame: (game: MediaGame) => void;
  error?: string;
}

// Figma 14.3c: "vs Sparks · Thu, Jan 8 · 6:00 PM" (a school game, against the other side); a tournament game names
// both teams.
const gameLabel = (g: MediaGame) => {
  const start = new Date(g.start);
  const who = g.schoolSide ? `vs ${(g.schoolSide === "home" ? g.away : g.home).shortName}` : `${g.home.shortName} vs ${g.away.shortName}`;
  const day = start.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return `${who} · ${day} · ${start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

// The game of a "Game" template: a tournament picks the event (the shared picker) then one of its games;
// a school picks one of its own games.
export default function GameField({ gameId, onGame, error, className }: GameFieldProps & { className?: string }) {
  const { games = [], loading, isTournament, event, setEvent, noEvents } = useOrgGames({ teamNames: true });

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {isTournament && (
        <EventSelect
          value={event?.id ?? ""}
          onChange={(id, name) => setEvent(id ? { id, name } : null)}
          allowAll={false}
          selectedName={event?.name}
        />
      )}
      <Select
        label="Game"
        name="gameId"
        required
        value={gameId}
        onChange={(e) => {
          const game = games.find((g) => g.id === e.target.value);
          if (game) onGame(game);
        }}
        options={games.map((g) => ({ label: gameLabel(g), value: g.id }))}
        placeholder={
          loading ? "Loading…" : isTournament && noEvents ? "Pick an event first" : games.length ? "Choose a game" : "No games yet"
        }
        disabled={loading || games.length === 0}
        error={error}
        labelClassName={WIZARD_LABEL}
      />
    </div>
  );
}
