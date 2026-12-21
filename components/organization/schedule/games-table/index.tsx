"use client";

import Image from "next/image";
import { useState } from "react";
import Button from "@/components/common/button";
import DateBadge from "@/components/common/date-badge";
import ExpandToggle from "@/components/common/expand-toggle";
import GameStatusTag from "@/components/common/game-status-tag";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import RowActionsMenu from "@/components/common/row-actions-menu";
import GameDetailsPanel from "@/components/organization/schedule/game-details-panel";
import { venueDateParts, venueTime, venueZone } from "@/components/organization/schedule/game-date";
import {
  GAME_KIND_COLOR,
  GAME_KIND_LABEL,
  gameKind,
  gameStatusTag,
  gameTeam,
  isGameCompleted,
  todayKey,
} from "@/components/organization/schedule/game-status";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import type { ScheduleItem } from "@/utils/types/schedule";

// Figma column widths at the 688px table (Date 102, Opponent 128, Team 104, Location 104, Time 72, Status 112,
// menu 66). The three text columns share any extra width in the same proportions, so 688px is exact.
const COLUMNS = "grid grid-cols-[102px_minmax(128px,128fr)_minmax(104px,104fr)_minmax(104px,104fr)_72px_112px_66px]";

// Each row and the header sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";

const HEAD_TEXT = "text-xs font-medium leading-4 uppercase text-white whitespace-nowrap";

interface GameRowProps {
  game: ScheduleItem;
  today: string;
  // Show the venue's zone under the time (when the page's games aren't all in one zone).
  showZone: boolean;
  onEdit: (game: ScheduleItem) => void;
  onDuplicate: (game: ScheduleItem) => void;
  onDelete: (game: ScheduleItem) => void;
}

function GameRow({ game, today, showZone, onEdit, onDuplicate, onDelete }: GameRowProps) {
  const [expanded, setExpanded] = useState(false);
  // An opponent without its own logo shows the organisation's.
  const { savedSchool } = useSetup();
  const opponentLogo = game.opponentLogoUrl || savedSchool?.logoUrl;
  const { day, month, weekday } = venueDateParts(game);
  const status = gameStatusTag(game, today);
  const kind = gameKind(game);
  const team = gameTeam(game);
  const zone = showZone ? venueZone(game) : null;

  return (
    // Figma 2.2: an opened row gets a second 4% fill over its cells (4% twice is #ffffff14); its details panel
    // under it keeps its own single 4% fill.
    <div>
      <div className={cn(COLUMNS, expanded ? "bg-[#ffffff14]" : "bg-[#ffffff0a]", RULE)}>
        {/* DATE */}
        <div className="pl-4 pr-2 py-4 flex items-center gap-2">
          <ExpandToggle expanded={expanded} onToggle={() => setExpanded((v) => !v)} label="game details" />
          <DateBadge day={day} month={month} weekday={weekday} />
        </div>
        {/* OPPONENT */}
        <div className="min-w-0 px-2 py-4 flex items-center gap-2">
          {opponentLogo ? (
            <Image
              src={opponentLogo}
              alt=""
              width={40}
              height={40}
              // Opponent logos come from external hosts that aren't configured for the image optimizer.
              unoptimized
              className="size-10 shrink-0 object-contain"
            />
          ) : (
            <span className="size-10 shrink-0 rounded-full bg-white/10" />
          )}
          {/* Figma: "vs. Ballers" at home, "at Ballers" away. */}
          <p className="flex-1 min-w-0 text-xs font-medium leading-4 text-white break-words">
            {game.opponent ? `${game.homeAway === "away" ? "at" : "vs."} ${game.opponent}` : game.title}
          </p>
        </div>
        {/* TEAM */}
        <div className="min-w-0 px-2 py-4 flex items-center">
          {team ? (
            <p className="text-xs leading-[19px] text-white break-words">
              {team.name}
              {team.level && <span className="block text-[#a8a8b2]">{team.level}</span>}
            </p>
          ) : (
            <span className="text-xs leading-[19px] text-white/40">—</span>
          )}
        </div>
        {/* LOCATION — Home / Away shows once, as the coloured dot */}
        <div className="min-w-0 px-2 py-4 flex flex-col justify-center gap-1">
          <div className="flex items-center gap-1">
            <span className="size-6 shrink-0 flex items-center justify-center">
              <span className={cn("size-3 rounded-full", GAME_KIND_COLOR[kind])} />
            </span>
            <span className="text-xs font-medium leading-4 uppercase text-white whitespace-nowrap">{GAME_KIND_LABEL[kind]}</span>
          </div>
          {game.location && <p className="text-xs leading-[19px] text-white opacity-40 break-words">{game.location}</p>}
        </div>
        {/* TIME (venue time) */}
        <div className="px-2 py-4 flex flex-col justify-center">
          <span className="text-xs font-medium leading-4 uppercase text-white whitespace-nowrap">{venueTime(game)}</span>
          {zone && <span className="text-xs leading-[19px] text-white opacity-40">{zone}</span>}
        </div>
        {/* STATUS */}
        <div className="px-2 py-4 flex items-center justify-center">
          <GameStatusTag state={status.state} label={status.label} />
        </div>
        {/* ACTIONS */}
        <div className="pr-4 py-4 flex items-center justify-end">
          <RowActionsMenu
            ariaLabel="Game actions"
            // Figma 2.2: the open menu's button turns to a 12% fill with a white border.
            className="aria-expanded:border-white aria-expanded:bg-[#ffffff1f]"
            items={[
              {
                label: "Edit game",
                icon: <Image src="/icons/menu/edit.svg" alt="" width={18} height={18} className="size-[18px]" />,
                onSelect: () => onEdit(game),
              },
              {
                label: "Duplicate game",
                icon: <Image src="/icons/menu/copy.svg" alt="" width={18} height={18} className="size-[18px]" />,
                onSelect: () => onDuplicate(game),
              },
              {
                label: "Delete game",
                icon: <Image src="/icons/menu/trash.svg" alt="" width={18} height={18} className="size-[18px]" />,
                onSelect: () => onDelete(game),
                variant: "destructive",
              },
            ]}
          />
        </div>
      </div>
      {expanded && <GameDetailsPanel gameId={game.id} completed={isGameCompleted(game, today)} />}
    </div>
  );
}

interface GamesTableProps {
  games: ScheduleItem[];
  loading: boolean;
  emptyText: string;
  sortOrder: "asc" | "desc";
  onToggleSort: () => void;
  onEdit: (game: ScheduleItem) => void;
  onDuplicate: (game: ScheduleItem) => void;
  onDelete: (game: ScheduleItem) => void;
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

// Figma games table (Schedule 2.1): Date (sortable), Opponent, Team, Location, Time in the venue's zone, Status
// and the row menu, with numbered pages under it ("Showing 1 to 10 of 22 games").
export default function GamesTable({
  games,
  loading,
  emptyText,
  sortOrder,
  onToggleSort,
  onEdit,
  onDuplicate,
  onDelete,
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
}: GamesTableProps) {
  const today = todayKey();
  // "TIME (ET)" when every game on the page is in one zone; otherwise each row names its own.
  const zones = new Set(games.map((g) => venueZone(g)).filter((z): z is string => !!z));
  const sharedZone = zones.size === 1 ? [...zones][0] : null;
  const showZone = zones.size > 1;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col">
      <div className="overflow-x-auto">
        <div className="min-w-[688px]">
          <div className={cn(COLUMNS, "h-10 bg-[#ffffff14]", RULE)}>
            <div className="pl-12 pr-2 flex items-center">
              <Button
                variant="text"
                size="sm"
                label="Date"
                aria-label={`Sort by date, ${sortOrder === "asc" ? "earliest" : "latest"} first`}
                onClick={onToggleSort}
                // Not shrunk to the 46px cell: "DATE" and the arrow run past it, as in Figma.
                className={cn("h-auto shrink-0 gap-1 rounded-none", HEAD_TEXT, "hover:text-white/80")}
              >
                <Image src="/icons/icon-sort.svg" alt="" width={18} height={18} className="size-[18px]" />
              </Button>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>Opponent</span>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>Team</span>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>Location</span>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>{sharedZone ? `Time (${sharedZone})` : "Time"}</span>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>Status</span>
            </div>
            <div aria-hidden />
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader />
            </div>
          ) : games.length === 0 ? (
            <p className="py-12 text-center text-sm text-white/40">{emptyText}</p>
          ) : (
            games.map((game) => (
              <GameRow
                key={game.id}
                game={game}
                today={today}
                showZone={showZone}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
              />
            ))
          )}
        </div>
      </div>
      {!loading && total > 0 && (
        <Pagination
          page={page}
          pageCount={Math.max(1, pageCount)}
          onChange={onPageChange}
          summary={`Showing ${from} to ${to} of ${total} games`}
        />
      )}
    </div>
  );
}
