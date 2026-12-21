"use client";

import { useMemo } from "react";
import type { Column } from "@/components/common/generic-table";
import { formatTime, gameStart } from "@/components/organization/schedule/game-date";
import TeamCrest from "@/components/organization/teams/team-crest";
import { Text } from "@/components/organization/teams/team-details/columns";
import PeopleList, { type PeopleFilter } from "@/components/organization/teams/team-details/people-list";
import TeamStatusPill from "@/components/organization/teams/team-details/team-status-pill";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";
import type { ScheduleItem } from "@/utils/types/schedule";

// A game is taken as over this long after its start when scorekeeping didn't say.
const GAME_LENGTH_MS = 3 * 60 * 60 * 1000;

const SIDE: Record<string, string> = { home: "Home", away: "Away", neutral: "Neutral" };

function statusOf(g: ScheduleItem, now: number): string {
  if (g.status === "cancelled") return "Cancelled";
  if (g.status === "postponed") return "Postponed";
  if (g.matchStatus === "final" || g.status === "final" || g.result) return "Final";
  if (g.matchStatus === "live" || g.status === "live") return "Live";
  const at = new Date(gameStart(g)).getTime();
  if (at + GAME_LENGTH_MS < now) return "Final";
  return at <= now ? "Live" : "Upcoming";
}

const dateOf = (g: ScheduleItem) =>
  new Date(gameStart(g)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

const search = (g: ScheduleItem) => [g.opponent ?? "", g.location ?? "", g.title];

// Schedule tab (not in the design): the team's games in the Players table's style (Figma 3.4) — the opponent's
// crest with "vs" / "at" and the side and venue under it, then the date, time and status.
interface ScheduleTabProps {
  games: ScheduleItem[];
  loading: boolean;
  // When the games were read.
  now: number;
}

export default function ScheduleTab({ games, loading, now }: ScheduleTabProps) {
  const columns = useMemo<Column<ScheduleItem>[]>(() => {
    return [
      {
        header: "Game",
        cls: "flex-1 min-w-[200px] pl-4 pr-2",
        cell: (g) => {
          const opponent = g.opponent || "TBD";
          const sub = [g.homeAway ? SIDE[g.homeAway] : null, g.location].filter(Boolean).join(" · ");
          return (
            <div className="flex-1 min-w-0 flex items-center gap-2">
              <TeamCrest logoUrl={g.opponentLogoUrl || FALLBACK_CREST} />
              <div className="flex-1 min-w-0 -mb-px flex flex-col gap-1 text-xs text-white">
                <span className="font-semibold leading-[18px] truncate">{`${g.homeAway === "away" ? "at" : "vs"} ${opponent}`}</span>
                <span className="leading-[19px] opacity-40 truncate">{sub || "—"}</span>
              </div>
            </div>
          );
        },
      },
      { header: "Date", cls: "w-38 shrink-0", cell: (g) => <Text tall>{dateOf(g)}</Text> },
      { header: "Time", cls: "w-24 shrink-0", cell: (g) => <Text>{formatTime(gameStart(g), g.isAllDay).time}</Text> },
      {
        header: "Status",
        cls: "w-28 shrink-0 pr-4",
        cell: (g) => <TeamStatusPill label={statusOf(g, now)} green={["Upcoming", "Live"]} />,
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
      rows={games}
      loading={loading}
      columns={columns}
      getKey={(g) => g.id}
      searchFields={search}
      noun="games"
      filters={filters}
    />
  );
}
