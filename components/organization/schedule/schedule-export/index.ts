import { venueTime, venueZone } from "@/components/organization/schedule/game-date";
import { GAME_KIND_LABEL, gameKind, gameStatusTag, gameTeam, todayKey } from "@/components/organization/schedule/game-status";
import { backendFetch } from "@/utils/api-call";
import { routes } from "@/utils/routes";
import type { ScheduleItem, ScheduleListResponse } from "@/utils/types/schedule";

// The list sends at most 100 games a page; 20 pages is far past any season.
const PAGE_LIMIT = 100;
const MAX_PAGES = 20;

// Every game of the schedule, in date order, for Export and Print. Null when a page couldn't be read.
export async function loadAllGames(): Promise<ScheduleItem[] | null> {
  const games: ScheduleItem[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const query = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT), sortOrder: "asc" });
    try {
      const res = await backendFetch(`${routes.api.listSchedules}?${query}`);
      if (!res.ok) return null;
      const json = (await res.json().catch(() => null)) as ScheduleListResponse | null;
      const body = json?.data?.[0];
      if (!body) return null;
      games.push(...body.items);
      if (body.pagination.isLast || page >= body.pagination.totalPages) break;
    } catch {
      return null;
    }
  }
  return games;
}

// "Fri, Jan 11, 2026": the venue's date, as the table reads it.
function venueDateLabel(game: ScheduleItem): string {
  const d = new Date(game.start);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

// One game as the export's columns, worded as on the Schedule's table.
interface ScheduleRow {
  date: string;
  time: string;
  opponent: string;
  homeAway: string;
  team: string;
  location: string;
  status: string;
}

const COLUMNS: { key: keyof ScheduleRow; label: string }[] = [
  { key: "date", label: "Date" },
  { key: "time", label: "Time" },
  { key: "opponent", label: "Opponent" },
  { key: "homeAway", label: "Home / Away" },
  { key: "team", label: "Team" },
  { key: "location", label: "Location" },
  { key: "status", label: "Status" },
];

function toRows(games: ScheduleItem[]): ScheduleRow[] {
  const today = todayKey();
  return games.map((game) => {
    const zone = venueZone(game);
    const team = gameTeam(game);
    return {
      date: venueDateLabel(game),
      time: [venueTime(game), zone].filter(Boolean).join(" "),
      opponent: game.opponent ? `${game.homeAway === "away" ? "at" : "vs."} ${game.opponent}` : game.title,
      homeAway: GAME_KIND_LABEL[gameKind(game)],
      team: team ? [team.name, team.level].filter(Boolean).join(" · ") : "",
      location: game.location ?? "",
      status: gameStatusTag(game, today).label,
    };
  });
}

// "schedule-2026-12-23": the file name, with today's date.
const fileStem = () => `schedule-${todayKey()}`;

// A CSV cell: quoted when it holds a comma, quote or line break, with quotes doubled.
const csvCell = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

// Export Schedule: the games as a CSV file.
export function downloadScheduleCsv(games: ScheduleItem[]) {
  const lines = [
    COLUMNS.map((c) => c.label).join(","),
    ...toRows(games).map((row) => COLUMNS.map((c) => csvCell(row[c.key])).join(",")),
  ];
  // The BOM lets Excel read the file as UTF-8 (names with accents).
  const blob = new Blob([`\uFEFF${lines.join("\r\n")}\r\n`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileStem()}.csv`;
  link.click();
  // After the click has started the download.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The printed page: the organisation's name, then a plain black-on-white table of the games.
function printDocument(games: ScheduleItem[], orgName: string): string {
  const head = COLUMNS.map((c) => `<th>${escapeHtml(c.label)}</th>`).join("");
  const body = toRows(games)
    .map((row) => `<tr>${COLUMNS.map((c) => `<td>${escapeHtml(row[c.key])}</td>`).join("")}</tr>`)
    .join("");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(fileStem())}</title><style>
@page { margin: 16mm 12mm; }
* { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111; }
h1 { margin: 0 0 4px; font-size: 20px; }
p { margin: 0 0 16px; font-size: 12px; color: #555; }
table { width: 100%; border-collapse: collapse; font-size: 11px; }
th, td { padding: 6px 8px; border-bottom: 1px solid #ddd; text-align: left; vertical-align: top; }
th { font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 2px solid #111; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
</style></head><body><h1>${escapeHtml(orgName)}</h1><p>Schedule · ${games.length} ${games.length === 1 ? "game" : "games"} · Printed ${escapeHtml(
    new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
  )}</p><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`;
}

// Print Schedule (and Export as PDF, through the print dialog's "Save as PDF"): the games printed from a hidden
// frame, so the page itself isn't printed and no pop-up is opened.
export function printSchedule(games: ScheduleItem[], orgName: string) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  document.body.appendChild(frame);
  const win = frame.contentWindow;
  if (!win) {
    frame.remove();
    return;
  }
  win.document.open();
  win.document.write(printDocument(games, orgName));
  win.document.close();
  // Removed once the dialog closes (print() waits for it in every major browser).
  win.focus();
  win.print();
  setTimeout(() => frame.remove(), 1000);
}
