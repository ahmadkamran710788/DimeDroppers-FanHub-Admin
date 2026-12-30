"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Button from "@/components/common/button";
import { venueDayKey } from "@/components/organization/schedule/game-date";
import {
  GAME_KIND_COLOR,
  GAME_KIND_LABEL,
  gameKind,
  isGameCompleted,
  todayKey,
  type GameKind,
} from "@/components/organization/schedule/game-status";
import SideCard from "@/components/organization/schedule/side-card";
import apiCall from "@/utils/api-call";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import type { ScheduleItem, ScheduleListResponse } from "@/utils/types/schedule";

type DotKind = GameKind | "completed";

// The calendar's own dot colours (Figma draws Away a lighter purple here than in the legend).
const DOT_COLOR: Record<DotKind, string> = { ...GAME_KIND_COLOR, home: "bg-[#05df72]", away: "bg-[#a854f7]" };

const LEGEND: { kind: DotKind; label: string }[] = [
  { kind: "home", label: GAME_KIND_LABEL.home },
  { kind: "neutral", label: GAME_KIND_LABEL.neutral },
  { kind: "away", label: GAME_KIND_LABEL.away },
  { kind: "event", label: GAME_KIND_LABEL.event },
  { kind: "completed", label: "Completed" },
];

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

// The narrowest phones have less than the 284px a week takes: the seven days share what there is.
const NARROW_CELL = "max-[374px]:flex-1 max-[374px]:min-w-0 max-[374px]:mr-0";

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (y: number, m: number, d: number) => {
  const date = new Date(y, m, d);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

interface Cell {
  key: string;
  label: string;
  inMonth: boolean;
}

// Six weeks from the Sunday on or before the 1st, as in Figma (the days of the months around it faded; the next
// month's written "01", "02", …).
function monthCells(year: number, month: number): Cell[] {
  const first = new Date(year, month, 1).getDay();
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(year, month, 1 - first + i);
    const inMonth = date.getMonth() === month;
    const after = !inMonth && date > new Date(year, month, 1);
    return {
      key: dayKey(date.getFullYear(), date.getMonth(), date.getDate()),
      label: after ? pad(date.getDate()) : String(date.getDate()),
      inMonth,
    };
  });
}

// The month's games, read from the list with the month as the date range.
function useMonthGames(year: number, month: number, refreshKey: number) {
  const [games, setGames] = useState<{ key: string; items: ScheduleItem[] } | null>(null);
  const key = `${year}-${month}-${refreshKey}`;
  useEffect(() => {
    let cancelled = false;
    const last = new Date(year, month + 1, 0).getDate();
    apiCall<ScheduleListResponse>({
      endpoint: routes.api.listSchedules,
      method: "GET",
      data: { page: 1, limit: 100, sortOrder: "asc", from: dayKey(year, month, 1), to: dayKey(year, month, last) },
    }).then((result) => {
      if (cancelled) return;
      const body = result.success ? result.data?.data?.[0] : undefined;
      setGames({ key, items: body?.items ?? [] });
    });
    return () => {
      cancelled = true;
    };
  }, [year, month, key]);
  return games?.key === key ? games.items : [];
}

interface MiniCalendarProps {
  // The month to open on (the next game's), as a "YYYY-MM-DD" venue date; today's month without one.
  initialDate?: string | null;
  // Bumped after a game is added, edited or deleted, to reload the dots.
  refreshKey?: number;
}

// Figma "Calendar" (Schedule 2.1): the month with today in the gradient circle and a dot under every game day in
// the game's colour (Home, Neutral, Away, Event, Completed).
export default function MiniCalendar({ initialDate, refreshKey = 0 }: MiniCalendarProps) {
  const now = new Date();
  const start = initialDate ? new Date(`${initialDate.slice(0, 10)}T00:00:00`) : now;
  const [year, setYear] = useState(Number.isNaN(start.getTime()) ? now.getFullYear() : start.getFullYear());
  const [month, setMonth] = useState(Number.isNaN(start.getTime()) ? now.getMonth() : start.getMonth());
  const games = useMonthGames(year, month, refreshKey);
  const today = todayKey(now);

  const dots = new Map<string, DotKind[]>();
  for (const game of games) {
    const kind: DotKind = isGameCompleted(game, today) ? "completed" : gameKind(game);
    const day = venueDayKey(game);
    const kinds = dots.get(day) ?? [];
    if (!kinds.includes(kind)) dots.set(day, [...kinds, kind]);
  }

  const go = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };
  const cells = monthCells(year, month);
  const monthLabel = new Date(year, month).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <SideCard
      title="Calendar"
      action={
        <Button
          variant="text"
          label="Today"
          onClick={() => {
            setYear(now.getFullYear());
            setMonth(now.getMonth());
          }}
          className="h-auto min-w-0 text-base font-medium leading-6 text-white hover:text-white/80"
        />
      }
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Button
            variant="text"
            aria-label="Previous month"
            icon={<Image src="/icons/icon-chevron-down-white.svg" alt="" width={24} height={24} className="size-6 rotate-90" />}
            size="icon"
            onClick={() => go(-1)}
            className="size-6"
          />
          <span className="text-base font-semibold leading-6 text-white">{monthLabel}</span>
          <Button
            variant="text"
            aria-label="Next month"
            icon={<Image src="/icons/icon-chevron-down-white.svg" alt="" width={24} height={24} className="size-6 -rotate-90" />}
            size="icon"
            onClick={() => go(1)}
            className="size-6"
          />
        </div>

        <div className="p-2 flex flex-col">
          {/* 42px cells overlapping by 1.67px fill the 284px row, as in Figma; where the calendar is wider (under the
              games on phones and tablets) the days spread out. */}
          <div className="flex max-xl:justify-between opacity-70">
            {WEEKDAYS.map((d, i) => (
              <div key={d} className={cn("w-[42px] shrink-0 p-1 flex items-center justify-center", i < 6 && "-mr-[1.667px]", NARROW_CELL)}>
                <span className="w-[26px] p-2 flex justify-center text-xs leading-[19px] text-white uppercase">{d}</span>
              </div>
            ))}
          </div>
          {Array.from({ length: 6 }, (_, week) => (
            <div key={week} className="flex max-xl:justify-between items-start">
              {cells.slice(week * 7, week * 7 + 7).map((cell, i) => {
                const isToday = cell.key === today;
                const kinds = cell.inMonth ? dots.get(cell.key) : undefined;
                return (
                  <div
                    key={cell.key}
                    aria-current={isToday ? "date" : undefined}
                    className={cn(
                      "w-[42px] shrink-0 p-1 flex items-center justify-center rounded-full",
                      i < 6 && "-mr-[1.667px]",
                      NARROW_CELL,
                      !cell.inMonth && "opacity-30"
                    )}
                    style={
                      isToday
                        ? { backgroundImage: "linear-gradient(237.06902671910697deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)" }
                        : undefined
                    }
                  >
                    {/* Figma: a plain day is 48px (8px around a 24px line); a day with games keeps the older 42px cell,
                        its number 5px down and the dots 32px down, so its number sits 3px higher. */}
                    <div className={cn("relative w-[22px] flex justify-center", kinds ? "h-[34px] pt-[5px]" : "py-2")}>
                      <span className="text-base leading-6 text-white whitespace-nowrap">{cell.label}</span>
                      {kinds && (
                        <span className="absolute top-8 left-1/2 -translate-x-1/2 flex gap-0.5">
                          {kinds.slice(0, 3).map((kind) => (
                            <span key={kind} className={cn("size-1.5 rounded-full", DOT_COLOR[kind])} />
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Figma's divider takes no height: a 1px line centred on the 8px gaps. */}
        <div className="h-px -my-[0.5px] bg-white/10" />

        <div className="grid grid-cols-2 min-[375px]:grid-cols-3 gap-x-2 gap-y-1">
          {LEGEND.map(({ kind, label }) => (
            <div key={kind} className="flex items-center">
              <span className="size-6 shrink-0 flex items-center justify-center">
                <span className={cn("size-3 rounded-full", GAME_KIND_COLOR[kind])} />
              </span>
              <span className="text-sm leading-5 text-white whitespace-nowrap">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </SideCard>
  );
}
