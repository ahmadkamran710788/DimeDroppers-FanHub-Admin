"use client";

import Image from "next/image";
import { Fragment } from "react";
import ExpandToggle from "@/components/common/expand-toggle";
import Loader from "@/components/common/loader";
import OrgCrest from "@/components/common/org-crest";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import StatusPill from "@/components/common/status-pill";
import {
  CANCELLED_CHIP,
  HOME_AWAY_COLOR,
  HOME_AWAY_LABEL,
  TICKET_CHIP,
  gameDay,
  gameName,
  gameTime,
} from "@/components/organization/buy-tickets/data";
import GameAttendance from "@/components/organization/buy-tickets/game-attendance";
import { cn } from "@/utils/cn";
import { knownGender } from "@/utils/helper";
import type { TicketScheduleGame } from "@/utils/types/tickets";

// Figma 10.1 at its 1072px table: Game 340, Date & time 152, Home / Away 120, Location 224, Tickets 120, Actions 116.
// Game and Location share any other width in that ratio, so 1072px is exact; narrower, they shrink to their minimums
// and then the table scrolls sideways. A tournament has no home side and no row actions.
const COLUMNS = {
  school: "grid-cols-[minmax(200px,340fr)_152px_120px_minmax(140px,224fr)_120px_116px] min-w-[848px]",
  tournament: "grid-cols-[minmax(240px,340fr)_152px_minmax(160px,224fr)_120px] min-w-[672px]",
};

// Each row and the header sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";

const HEAD = "py-3 px-2 text-xs font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap";

interface GamesTableProps {
  games: TicketScheduleGame[];
  loading: boolean;
  emptyText: string;
  isTournament: boolean;
  // The game whose "Tickets sold" is open under its row.
  expandedId: string | null;
  onToggle: (gameId: string) => void;
  onOpenTicketPage: () => void;
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

// Figma 10.1 games table: each game with its date, home / away, location and ticket status, a row menu, and an
// opened row's tickets sold under it; numbered pages below ("Showing 1 to 10 of 68 games").
export default function GamesTable({
  games,
  loading,
  emptyText,
  isTournament,
  expandedId,
  onToggle,
  onOpenTicketPage,
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
}: GamesTableProps) {
  const cols = isTournament ? COLUMNS.tournament : COLUMNS.school;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col">
      <div className="overflow-x-auto">
        <div className={cn("grid", cols)}>
          {/* Header */}
          <div className={cn("col-span-full grid grid-cols-subgrid h-10 bg-[#ffffff14]", RULE)}>
            <span className={cn(HEAD, "pl-4")}>Game</span>
            <span className={HEAD}>Date &amp; time</span>
            {!isTournament && <span className={HEAD}>Home / Away</span>}
            <span className={HEAD}>Location</span>
            <span className={HEAD}>Tickets</span>
            {!isTournament && <span className={cn(HEAD, "pr-4 text-right")}>Actions</span>}
          </div>

          {loading ? (
            <div className="col-span-full flex justify-center py-12">
              <Loader />
            </div>
          ) : games.length === 0 ? (
            <p className="col-span-full py-12 text-center text-sm text-white/40">{emptyText}</p>
          ) : (
            games.map((g) => {
              const expanded = expandedId === g.id;
              const chip = g.status === "cancelled" ? CANCELLED_CHIP : TICKET_CHIP[g.ticketStatus];
              // A tournament game is between two of its teams, named in its title ("A vs B"); the API's `matchup`
              // puts the organisation's name on one side.
              const name = isTournament ? g.title || g.matchup : gameName(g);
              const details = [g.sports, g.level, knownGender(g.gender)].filter(Boolean).join(" · ");
              return (
                <Fragment key={g.id}>
                  <div className={cn("col-span-full grid grid-cols-subgrid bg-[#ffffff0a]", RULE)}>
                    {/* GAME */}
                    <div className="min-w-0 pl-4 pr-2 py-4 flex items-center gap-3">
                      <ExpandToggle expanded={expanded} onToggle={() => onToggle(g.id)} label="tickets sold" />
                      {/* The opponent's logo, else the organisation's (as on the other pages). */}
                      <OrgCrest size={32} logoUrl={g.opponentLogoUrl} className="border-0" />
                      <div className="min-w-0 flex flex-col gap-1">
                        <span className="text-base font-semibold leading-6 text-white truncate" title={name}>
                          {name}
                        </span>
                        {details && <span className="text-xs leading-[19px] text-[#ffffff99] truncate">{details}</span>}
                      </div>
                    </div>
                    {/* DATE & TIME (the venue's) */}
                    <div className="px-2 py-4 flex flex-col justify-center gap-1 whitespace-nowrap">
                      <span className="text-sm leading-5 text-white">{gameDay(g)}</span>
                      <span className="text-xs leading-[19px] text-[#ffffff99]">{gameTime(g)}</span>
                    </div>
                    {/* HOME / AWAY */}
                    {!isTournament && (
                      <div className="px-2 py-4 flex items-center">
                        {g.homeAway ? (
                          <span className="flex items-center gap-1">
                            <span className={cn("size-3 shrink-0 rounded-full", HOME_AWAY_COLOR[g.homeAway])} />
                            <span className="text-xs font-medium leading-4 uppercase text-white whitespace-nowrap">
                              {HOME_AWAY_LABEL[g.homeAway]}
                            </span>
                          </span>
                        ) : (
                          <span className="text-sm leading-5 text-white/40">—</span>
                        )}
                      </div>
                    )}
                    {/* LOCATION */}
                    <div className="min-w-0 px-2 py-4 flex items-center">
                      <p className={cn("text-sm leading-5 break-words", g.location ? "text-white" : "text-white/40")}>
                        {g.location || "—"}
                      </p>
                    </div>
                    {/* TICKETS */}
                    <div className="px-2 py-4 flex items-center">
                      <StatusPill label={chip.label} color={chip.color} textClassName={chip.text} />
                    </div>
                    {/* ACTIONS */}
                    {!isTournament && (
                      <div className="pl-2 pr-4 py-4 flex items-center justify-end">
                        <RowActionsMenu
                          ariaLabel={`Actions for ${name}`}
                          // Figma 10.1c: the open menu's button turns to a 12% fill with a white border.
                          className="aria-expanded:border-white aria-expanded:bg-[#ffffff1f]"
                          items={[
                            {
                              label: "Open ticket page",
                              icon: <Image src="/icons/icon-external-link-sm.svg" alt="" width={18} height={18} className="size-[18px]" />,
                              onSelect: onOpenTicketPage,
                            },
                          ]}
                        />
                      </div>
                    )}
                  </div>
                  {expanded && (
                    <div className="col-span-full">
                      <GameAttendance game={g} />
                    </div>
                  )}
                </Fragment>
              );
            })
          )}
        </div>
      </div>
      {!loading && total > 0 && (
        <Pagination
          page={page}
          pageCount={Math.max(1, pageCount)}
          onChange={onPageChange}
          summary={`Showing ${from} to ${to} of ${total} games`}
          // Figma 10.1: the bar's text and pages sit 8px in, under the table's cell padding.
          className="px-2"
        />
      )}
    </div>
  );
}
