"use client";

import Image from "next/image";
import { useMemo } from "react";
import type { Column } from "@/components/common/generic-table";
import GameStatusTag, { type GameStatusTagState } from "@/components/common/game-status-tag";
import { gameStart, venueDate, venueTime } from "@/components/organization/schedule/game-date";
import { Text } from "@/components/organization/teams/team-details/columns";
import PeopleList, { type PeopleFilter } from "@/components/organization/teams/team-details/people-list";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";
import type { ScheduleItem } from "@/utils/types/schedule";

// A game is taken as over this long after its start when scorekeeping didn't say.
const GAME_LENGTH_MS = 3 * 60 * 60 * 1000;

const SIDE: Record<string, string> = { home: "Home", away: "Away", neutral: "Neutral" };

type GameStatus = "Upcoming" | "Live" | "Final" | "Cancelled" | "Postponed";

export function statusOf(g: ScheduleItem, now: number): GameStatus {
  if (g.status === "cancelled") return "Cancelled";
  if (g.status === "postponed") return "Postponed";
  if (g.matchStatus === "final" || g.status === "final" || g.result) return "Final";
  if (g.matchStatus === "live" || g.status === "live") return "Live";
  const at = new Date(gameStart(g)).getTime();
  if (at + GAME_LENGTH_MS < now) return "Final";
  return at <= now ? "Live" : "Upcoming";
}

// The Game status tag's colour for each status (orange for a game called off or moved).
const TAG_STATE: Record<GameStatus, GameStatusTagState> = {
  Upcoming: "upcoming",
  Live: "live",
  Final: "final",
  Cancelled: "postponed",
  Postponed: "postponed",
};

// "Mon, Jan 11, 2027" in the venue's own time, as on the Schedule page (not the viewer's zone).
export const dateOf = (g: ScheduleItem) =>
  venueDate(g).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

const startOf = (g: ScheduleItem) => new Date(gameStart(g)).getTime();

const search = (g: ScheduleItem) => [g.opponent ?? "", g.location ?? "", g.title];

// Schedule tab (Figma 3.4a): the team's games, the ones still to play first (soonest first) and then the played
// ones (latest first). Each row: the opponent's logo with "vs" / "at" and the side and venue under it, then the
// date, time and the Game status tag.
interface ScheduleTabProps {
  games: ScheduleItem[];
  loading: boolean;
  // When the games were read.
  now: number;
}

export default function ScheduleTab({ games, loading, now }: ScheduleTabProps) {
  const rows = useMemo(() => {
    const done = (g: ScheduleItem) => statusOf(g, now) !== "Upcoming" && statusOf(g, now) !== "Live";
    const ahead = games.filter((g) => !done(g)).sort((a, b) => startOf(a) - startOf(b));
    const played = games.filter(done).sort((a, b) => startOf(b) - startOf(a));
    return [...ahead, ...played];
  }, [games, now]);

  // Figma's columns at the 1072px table: Game takes what's left (448), Date 264, Time 176, Status 184.
  const columns = useMemo<Column<ScheduleItem>[]>(() => {
    return [
      {
        header: "Game",
        cls: "flex-1 min-w-[200px] pl-4 pr-2",
        cell: (g) => {
          const opponent = g.opponent || "TBD";
          const sub = [g.homeAway ? SIDE[g.homeAway] : null, g.location].filter(Boolean).join(" · ");
          const logo = g.opponentLogoUrl || FALLBACK_CREST;
          return (
            <div className="flex-1 min-w-0 flex items-center gap-2">
              {/* The opponent's logo filling a 40px 12% white circle with a faint bottom edge. */}
              <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-[#ffffff1f] shadow-[inset_0px_-1px_0px_0px_#ffffff33]">
                <Image
                  src={logo}
                  alt=""
                  width={40}
                  height={40}
                  // Opponent logos come from external hosts that aren't configured for the image optimizer.
                  unoptimized={logo.startsWith("http")}
                  className="size-10 object-cover"
                />
              </span>
              <div className="flex-1 min-w-0 flex flex-col gap-1 text-white">
                <span className="text-base font-medium leading-6 truncate @max-[980px]:whitespace-normal @max-[980px]:wrap-break-word">{`${g.homeAway === "away" ? "at" : "vs"} ${opponent}`}</span>
                <span className="text-sm leading-[19px] opacity-70 truncate @max-[980px]:whitespace-normal @max-[980px]:wrap-break-word">{sub || "—"}</span>
              </div>
            </div>
          );
        },
      },
      { header: "Date", cls: "w-[264px] shrink-0", cell: (g) => <Text>{dateOf(g)}</Text> },
      { header: "Time", cls: "w-[176px] shrink-0", cell: (g) => <Text>{venueTime(g)}</Text> },
      {
        header: "Status",
        cls: "w-[184px] shrink-0",
        cell: (g) => {
          const status = statusOf(g, now);
          // Figma 3.4a draws the tag 24px tall here (4px above and below its Medium 14/16 label).
          return <GameStatusTag state={TAG_STATE[status]} label={status} className="py-1 text-sm leading-4" />;
        },
      },
    ];
  }, [now]);
  const filters = useMemo<PeopleFilter<ScheduleItem>[]>(
    () => [
      { label: "Side", value: (g) => (g.homeAway ? SIDE[g.homeAway] : "") },
      { label: "Status", value: (g) => statusOf(g, now) },
    ],
    [now]
  );

  return (
    <PeopleList
      rows={rows}
      loading={loading}
      columns={columns}
      getKey={(g) => g.id}
      searchFields={search}
      noun="games"
      filters={filters}
    />
  );
}
