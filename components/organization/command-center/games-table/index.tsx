"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Button from "@/components/common/button";
import DateBadge from "@/components/common/date-badge";
import ExpandToggle from "@/components/common/expand-toggle";
import GameStatusTag from "@/components/common/game-status-tag";
import RowActionsMenu, { type RowAction } from "@/components/common/row-actions-menu";
import TeamAvatar from "@/components/common/team-avatar";
import type { GameRowData } from "@/components/organization/command-center/game-rows";
import GameDetailsPanel from "@/components/organization/schedule/game-details-panel";
import { GAME_KIND_COLOR, GAME_KIND_LABEL } from "@/components/organization/schedule/game-status";
import { cn } from "@/utils/cn";

// Figma's columns at the 1070px table: Date 120, Opponent (the rest, 230), Team 184, Location 216, Score 112,
// Status 136, menu 72; from 860px the same columns a little tighter. Narrower than that (tablets, phones) a row is a
// stack in two columns, so nothing scrolls sideways or is cut: date and menu, the opponent on its own line, location and
// score, then team and status.
const COLUMNS =
  "grid grid-cols-[minmax(0,1fr)_auto] @min-[860px]:grid-cols-[120px_minmax(0,1fr)_150px_180px_104px_136px_72px] @min-[1000px]:grid-cols-[120px_minmax(0,1fr)_184px_216px_112px_136px_72px]";

// Each row and the header sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";

const HEAD_TEXT = "text-sm font-medium leading-4 uppercase text-white whitespace-nowrap";

interface RowProps {
  row: GameRowData;
  actions: RowAction[];
}

function GameRow({ row, actions }: RowProps) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      {/* Figma: an opened row gets a second 4% fill over its cells (#ffffff14), as on the Schedule. */}
      <div className={cn(COLUMNS, "@max-[860px]:pb-2", expanded ? "bg-[#ffffff14]" : "bg-[#ffffff0a]", RULE)}>
        {/* DATE */}
        <div className="@max-[860px]:order-1 pl-4 pr-2 py-4 flex items-center gap-2">
          <ExpandToggle expanded={expanded} onToggle={() => setExpanded((v) => !v)} label="game details" />
          <DateBadge day={row.date.day} month={row.date.month} weekday={row.date.weekday} spaced />
        </div>
        {/* OPPONENT */}
        <div className="@max-[860px]:order-3 @max-[860px]:col-span-2 @max-[860px]:px-4 @max-[860px]:py-2 min-w-0 px-2 py-4 flex items-center gap-2">
          {/* Figma "Opponent logo": the logo fills a 40px circle; without one, the initials. */}
          <TeamAvatar name={row.opponentName} logo={row.opponentLogo} size={40} className="size-10" />
          <p className="flex-1 min-w-0 text-sm font-medium leading-4 text-white break-words">{row.opponent}</p>
        </div>
        {/* TEAM */}
        <div className="@max-[860px]:order-6 @max-[860px]:pl-4 @max-[860px]:py-2 min-w-0 px-2 py-4 flex items-center">
          {row.team ? (
            <p className="min-w-0 text-sm leading-[19px] text-white break-words">
              {row.team.name}
              {row.team.level && <span className="block text-[#ffffff99]">{row.team.level}</span>}
            </p>
          ) : (
            <span className="text-sm leading-[19px] text-white/40">—</span>
          )}
        </div>
        {/* LOCATION: Home / Away as the coloured dot, the venue under it */}
        <div className="@max-[860px]:order-4 @max-[860px]:pl-4 @max-[860px]:pr-0 @max-[860px]:py-2 min-w-0 px-2 py-4 flex flex-col justify-center gap-1">
          <div className="flex items-center gap-1">
            <span className="size-6 shrink-0 flex items-center justify-center">
              <span className={cn("size-3 rounded-full", GAME_KIND_COLOR[row.kind])} />
            </span>
            <span className="text-sm font-medium leading-4 uppercase text-white whitespace-nowrap">{GAME_KIND_LABEL[row.kind]}</span>
          </div>
          {row.venue && <p className="text-sm leading-[19px] text-white opacity-60 break-words">{row.venue}</p>}
        </div>
        {/* SCORE (live) / TIME (upcoming) */}
        <div className="@max-[860px]:order-5 @max-[860px]:pr-4 @max-[860px]:py-2 px-2 py-4 flex items-center justify-end @min-[860px]:justify-center">
          <span
            className={cn(
              "text-white whitespace-nowrap",
              row.isScore ? "font-display font-extrabold text-[28px] leading-9 uppercase" : "text-base font-semibold leading-6"
            )}
          >
            {row.middle}
          </span>
        </div>
        {/* STATUS: Figma's 24px tag */}
        <div className="@max-[860px]:order-7 @max-[860px]:justify-end @max-[860px]:pr-4 @max-[860px]:py-2 min-w-0 px-2 py-4 flex items-center">
          <GameStatusTag state={row.status.state} label={row.status.label} className="py-1 max-sm:py-0.5 text-sm leading-4" />
        </div>
        {/* ACTIONS */}
        <div className="@max-[860px]:order-2 pr-4 py-4 flex items-center justify-end">
          <RowActionsMenu
            ariaLabel={`Actions for ${row.opponent}`}
            className="aria-expanded:border-white aria-expanded:bg-[#ffffff1f]"
            items={actions}
          />
        </div>
      </div>
      {expanded && <GameDetailsPanel gameId={row.id} completed={row.completed} />}
    </div>
  );
}

interface GamesTableProps {
  rows: GameRowData[];
  // "Score" for live games, "Time" for upcoming ones.
  middleHeader: string;
  actionsFor: (row: GameRowData) => RowAction[];
}

// Figma "Live games table" (School Dashboard, rows view): Date (sortable), Opponent, Team, Location, Score or
// Time, Status and the row menu; each row opens the game's details under it, as on the Schedule.
export default function GamesTable({ rows, middleHeader, actionsFor }: GamesTableProps) {
  // The rows arrive in date order; the Date header flips them.
  const [newestFirst, setNewestFirst] = useState(false);
  const ordered = newestFirst ? [...rows].reverse() : rows;
  const head = (label: string, className?: string): ReactNode => (
    // The stacked rows need no column titles.
    <div className={cn("hidden @min-[860px]:flex px-2 items-center", className)}>
      <span className={HEAD_TEXT}>{label}</span>
    </div>
  );

  return (
    <div className="@container">
      <div>
        <div className={cn(COLUMNS, "h-10 bg-[#ffffff14]", RULE)}>
          <div className="pl-12 pr-2 flex items-center">
            <Button
              variant="text"
              size="sm"
              label="Date"
              aria-label={`Sort by date, ${newestFirst ? "earliest" : "latest"} first`}
              onClick={() => setNewestFirst((v) => !v)}
              className={cn("h-auto shrink-0 gap-1 rounded-none", HEAD_TEXT, "hover:text-white/80")}
            >
              <Image src="/icons/icon-sort.svg" alt="" width={18} height={18} className="size-[18px]" />
            </Button>
          </div>
          {head("Opponent")}
          {head("Team")}
          {head("Location")}
          {head(middleHeader, "justify-center")}
          {head("Status")}
          <div aria-hidden />
        </div>
        {ordered.map((row) => (
          <GameRow key={row.id} row={row} actions={actionsFor(row)} />
        ))}
      </div>
    </div>
  );
}
