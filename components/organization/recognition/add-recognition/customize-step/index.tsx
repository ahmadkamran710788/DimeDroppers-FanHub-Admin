"use client";

import { useState } from "react";
import Button from "@/components/common/button";
import Input from "@/components/common/input";
import Select from "@/components/common/select";
import Textarea from "@/components/common/textarea";
import type { MediaGame } from "@/components/organization/media/data";
import { CARD_SWATCHES, HEX_COLOR, MESSAGE_MAX, SHOUTOUT_TEMPLATES } from "@/components/organization/recognition/add-recognition/data";
import GameField from "@/components/organization/recognition/add-recognition/game-field";
import TeamField, { type PickedTeam } from "@/components/organization/recognition/add-recognition/team-field";
import type { GamePerson } from "@/components/organization/recognition/add-recognition/use-game-people";
import WizardCard, { WIZARD_LABEL } from "@/components/organization/recognition/add-recognition/wizard-card";
import type { PlayerTemplate } from "@/components/organization/recognition/player-card";
import type { RecognitionTemplate } from "@/components/organization/recognition/recognitions-data";
import { cn } from "@/utils/cn";

export interface CustomizeForm {
  // The game ("Game" template) or, for a tournament's "Profile" template, the team.
  gameId: string;
  teamId: string;
  // A school game's side whose people are listed: "home", "away", or "" until picked.
  side: "" | "home" | "away";
  // The player recognized.
  playerId: string;
  message: string;
  // The staff member giving the recognition.
  giverId: string;
  // "Athlete of the Month": the month it's for, "YYYY-MM".
  period: string;
}

interface CustomizeStepProps {
  template: PlayerTemplate;
  isTournament: boolean;
  badge: RecognitionTemplate;
  onBadge: (t: RecognitionTemplate) => void;
  // The card colour, #RRGGBB.
  color: string;
  onColor: (hex: string) => void;
  onGame: (game: MediaGame) => void;
  onTeam: (team: PickedTeam) => void;
  players: GamePerson[];
  // Recognized By: the staff members to pick from.
  givers: GamePerson[];
  peopleLoading: boolean;
  // Whether the game / team the people come from is picked yet.
  sourceChosen: boolean;
  // Editing: the recognition's game and people, kept unless "Change" is pressed; null when picking them.
  kept: { giver: string; player: string; game: string | null; onChange: () => void } | null;
  // A school game's two teams, to pick whose people to list; null otherwise.
  gameSides: { home: string; away: string } | null;
  form: CustomizeForm;
  errors: Record<string, string>;
  update: <K extends keyof CustomizeForm>(key: K, value: CustomizeForm[K]) => void;
}

// Figma 14.3c: "Jordan Smith · #12".
const playerLabel = (p: GamePerson) => `${p.name}${p.number !== undefined ? ` · #${p.number}` : ""}`;

const ROW = "grid grid-cols-1 sm:grid-cols-2 gap-4";

// Step 3 of Add Recognition (Figma 14.3c), with the fields the picked template needs
// (FANHUB_RECOGNITION_TEMPLATES_AND_RULES):
// - "Game" (template 5): the game (a school then picks one of its two teams), then Recognized By and the player.
// - "Profile" (template 6): no game; the team is picked (a tournament event team or a school team); then Recognized
//   By and the player.
// Both: the award badge, the card colour and the shout-out.
export default function CustomizeStep({
  template,
  isTournament,
  badge,
  onBadge,
  color,
  onColor,
  onGame,
  onTeam,
  players,
  givers,
  peopleLoading,
  sourceChosen,
  kept,
  gameSides,
  form,
  errors,
  update,
}: CustomizeStepProps) {
  const usesGame = template !== "Profile";
  const waitingFor = usesGame ? (isTournament ? "Choose the game first" : "Choose the game and team first") : "Choose the team first";
  // What is typed in the hex field until it is a whole colour (a swatch replaces it).
  const [hexDraft, setHexDraft] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-10 min-w-0">
      {kept ? (
        <WizardCard title="Game and player">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <dl className="flex-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm leading-5">
              {kept.game && (
                <>
                  <dt className="text-white/60">Game</dt>
                  <dd className="truncate">{kept.game}</dd>
                </>
              )}
              <dt className="text-white/60">Recognized by</dt>
              <dd className="truncate">{kept.giver}</dd>
              <dt className="text-white/60">Player</dt>
              <dd className="truncate">{kept.player}</dd>
            </dl>
            <Button variant="glass" label="Change" onClick={kept.onChange} className="px-6 shrink-0" />
          </div>
        </WizardCard>
      ) : (
        <>
          <WizardCard title={usesGame ? "Select a game" : "Select a team"}>
            {usesGame ? (
              <div className={ROW}>
                <GameField gameId={form.gameId} onGame={onGame} error={errors.gameId} className={isTournament ? "sm:col-span-2" : undefined} />
                {!isTournament && (
                  <Select
                    label="Team"
                    name="side"
                    required
                    value={form.side}
                    onChange={(e) => update("side", e.target.value as CustomizeForm["side"])}
                    options={gameSides ? [{ label: gameSides.home, value: "home" }, { label: gameSides.away, value: "away" }] : []}
                    placeholder={gameSides ? "Choose a team" : "Choose the game first"}
                    disabled={!gameSides}
                    error={errors.side}
                    labelClassName={WIZARD_LABEL}
                  />
                )}
              </div>
            ) : (
              <TeamField isTournament={isTournament} teamId={form.teamId} onTeam={onTeam} error={errors.teamId} />
            )}
          </WizardCard>

          <WizardCard title="Select a player">
            <div className={ROW}>
              <Select
                label="Recognized By"
                name="giverId"
                required
                value={form.giverId}
                onChange={(e) => update("giverId", e.target.value)}
                options={givers.map((p) => ({ label: p.name, value: p.id }))}
                placeholder={!sourceChosen ? waitingFor : peopleLoading ? "Loading…" : givers.length ? "Choose a staff member" : "No staff on this team yet"}
                disabled={!sourceChosen || peopleLoading || givers.length === 0}
                error={errors.giverId}
                labelClassName={WIZARD_LABEL}
              />
              <Select
                label="Player"
                name="playerId"
                required
                value={form.playerId}
                onChange={(e) => update("playerId", e.target.value)}
                options={players.map((p) => ({ label: playerLabel(p), value: p.id }))}
                placeholder={!sourceChosen ? waitingFor : peopleLoading ? "Loading…" : players.length ? "Choose a player" : "No players on this team yet"}
                disabled={!sourceChosen || peopleLoading || players.length === 0}
                error={errors.playerId}
                labelClassName={WIZARD_LABEL}
              />
            </div>
          </WizardCard>
        </>
      )}

      <WizardCard title="Award badge">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {SHOUTOUT_TEMPLATES.map((t) => {
            const selected = t === badge;
            return (
              <Button
                key={t}
                label={t}
                aria-pressed={selected}
                onClick={() => onBadge(t)}
                className={cn(
                  "min-w-0 px-3 rounded-[8px] bg-[#ffffff0a] text-sm font-normal leading-5 hover:bg-white/[0.08]",
                  selected ? "gradient-ring border-0" : "border-[#ffffff1f]"
                )}
              />
            );
          })}
        </div>
        {badge === "Athlete of the Month" && (
          <Input
            type="month"
            label="Month"
            name="period"
            required
            labelClassName={WIZARD_LABEL}
            value={form.period}
            onChange={(e) => update("period", e.target.value)}
            error={errors.period}
            className="sm:max-w-[336px]"
          />
        )}
      </WizardCard>

      <WizardCard title="Card color">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {CARD_SWATCHES.map((s) => {
                const selected = s.hex.toUpperCase() === color.toUpperCase();
                return (
                  <Button
                    key={s.hex}
                    size="icon"
                    aria-label={`${s.name} card colour`}
                    aria-pressed={selected}
                    title={s.name}
                    onClick={() => {
                      setHexDraft(null);
                      onColor(s.hex);
                    }}
                    icon={
                      <span
                        className={cn("size-8 rounded-full", selected && "ring-2 ring-inset ring-white")}
                        style={{ backgroundImage: `linear-gradient(to bottom, ${s.hex}, ${s.to})` }}
                      />
                    }
                    className="size-8 bg-transparent"
                  />
                );
              })}
            </div>
            <Input
              label="Card colour (hex)"
              name="hexColor"
              labelClassName="sr-only"
              placeholder="#2563EB"
              value={hexDraft ?? color}
              onChange={(e) => {
                const v = e.target.value.trim().toUpperCase();
                setHexDraft(v);
                const hex = v.startsWith("#") ? v : `#${v}`;
                if (HEX_COLOR.test(hex)) onColor(hex);
              }}
              className="w-40"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Textarea
              label="Your Shout-Out"
              name="message"
              required
              labelClassName="leading-6"
              fieldClassName="h-[120px] px-[14px] py-[10px] leading-6 border-[#0b1c2d1c] shadow-[inset_0px_1px_0px_0px_#ffffff29]"
              value={form.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder="Share your words of encouragement..."
              maxLength={MESSAGE_MAX}
              showCounter={false}
              error={errors.message}
            />
            <p className="h-6 flex items-center justify-end text-xs leading-[19px] text-white/60">{`${form.message.length}/${MESSAGE_MAX} characters`}</p>
          </div>
        </div>
      </WizardCard>
    </div>
  );
}
