// A school game's real start. `start` is the venue's wall-clock time written with a "Z" (not a real UTC instant);
// `utcTime` is the true instant, so the viewer sees the game in their own time. Older rows have no `utcTime`. An
// all-day game keeps its date as written.
export const gameStart = (game: { start: string; utcTime?: string | null; isAllDay?: boolean }) =>
  (!game.isAllDay && game.utcTime) || game.start;

// Its end, moved by the same amount as the start (`end` is wall-clock time too).
export function gameEnd(game: { start: string; end: string | null; utcTime?: string | null; isAllDay?: boolean }): string | null {
  if (!game.end) return null;
  const shift = new Date(gameStart(game)).getTime() - new Date(game.start).getTime();
  const end = new Date(new Date(game.end).getTime() + (Number.isNaN(shift) ? 0 : shift));
  return Number.isNaN(end.getTime()) ? game.end : end.toISOString();
}

// Date parts for a game's date column, e.g. { day: 3, month: "SEP", weekday: "THU" }.
export function parseGameDate(iso: string): { day: number; month: string; weekday: string } {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { day: 0, month: "---", weekday: "---" };
  return {
    day: d.getDate(),
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    weekday: d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(),
  };
}

// Kick-off time plus the viewer's time zone city, e.g. { time: "10:00 PM", tz: "Karachi" }.
export function formatTime(iso: string, isAllDay: boolean): { time: string; tz: string } {
  if (isAllDay) return { time: "All Day", tz: "" };
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { time: "---", tz: "" };
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop() ?? "";
  return { time, tz };
}
