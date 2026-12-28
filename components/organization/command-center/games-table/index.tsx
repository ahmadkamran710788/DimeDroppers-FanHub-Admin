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
// Status 136, menu 72. Below 1000px the table scrolls sideways.
const COLUMNS = "grid grid-cols-[120px_minmax(0,1fr)_184px_216px_112px_136px_72px]";

// Each row and the header sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";

const HEAD_TEXT = "text-xs font-medium leading-4 uppercase text-white whitespace-nowrap";

interface RowProps {
  row: GameRowData;
  actions: RowAction[];
}

function GameRow({ row, actions }: RowProps) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      {/* Figma: an opened row gets a second 4% fill over its cells (#ffffff14), as on the Schedule. */}
      <div className={cn(COLUMNS, expanded ? "bg-[#ffffff14]" : "bg-[#ffffff0a]", RULE)}>
        {/* DATE */}
        <div className="pl-4 pr-2 py-4 flex items-center gap-2">
          <ExpandToggle expanded={expanded} onToggle={() => setExpanded((v) => !v)} label="game details" />
          <DateBadge day={row.date.day} month={row.date.month} weekday={row.date.weekday} />
        </div>
        {/* OPPONENT */}
        <div className="min-w-0 px-2 py-4 flex items-center gap-2">
          {row.opponentLogo ? (
            <Image
              src={row.opponentLogo}
              alt=""
              width={40}
              height={40}
              // Team logos come from external hosts that aren't configured for the image optimizer.
              unoptimized
              className="size-10 shrink-0 object-contain"
            />
          ) : (
            <TeamAvatar name={row.opponentName} size={40} className="size-10" />
          )}
          <p className="flex-1 min-w-0 text-xs font-medium leading-4 text-white break-words">{row.opponent}</p>
        </div>
        {/* TEAM */}
        <div className="min-w-0 px-2 py-4 flex items-center">
          {row.team ? (
            <p className="min-w-0 text-xs leading-[19px] text-white break-words">
              {row.team.name}
              {row.team.level && <span className="block text-[#ffffff99]">{row.team.level}</span>}
            </p>
          ) : (
            <span className="text-xs leading-[19px] text-white/40">—</span>
          )}
        </div>
        {/* LOCATION: Home / Away as the coloured dot, the venue under it */}
        <div className="min-w-0 px-2 py-4 flex flex-col justify-center gap-1">
          <div className="flex items-center gap-1">
            <span className="size-6 shrink-0 flex items-center justify-center">
              <span className={cn("size-3 rounded-full", GAME_KIND_COLOR[row.kind])} />
            </span>
            <span className="text-xs font-medium leading-4 uppercase text-white whitespace-nowrap">{GAME_KIND_LABEL[row.kind]}</span>
          </div>
          {row.venue && <p className="text-xs leading-[19px] text-white opacity-60 break-words">{row.venue}</p>}
        </div>
        {/* SCORE (live) / TIME (upcoming) */}
        <div className="px-2 py-4 flex items-center justify-center">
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
        <div className="min-w-0 px-2 py-4 flex items-center">
          <GameStatusTag state={row.status.state} label={row.status.label} className="py-1" />
        </div>
        {/* ACTIONS */}
        <div className="pr-4 py-4 flex items-center justify-end">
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
    <div className={cn("px-2 flex items-center", className)}>
      <span className={HEAD_TEXT}>{label}</span>
    </div>
  );

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[1000px]">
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
