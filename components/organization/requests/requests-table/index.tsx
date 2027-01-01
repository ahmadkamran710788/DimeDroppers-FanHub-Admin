"use client";

import Image from "next/image";
import Button from "@/components/common/button";
import DateBadge from "@/components/common/date-badge";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import TeamAvatar from "@/components/common/team-avatar";
import ContactAvatar from "@/components/organization/messages/contact-avatar";
import type { GameRequestConfig } from "@/components/organization/requests/config";
import type { RequestContext } from "@/components/organization/requests/use-request-context";
import { venueTime } from "@/components/organization/schedule/game-date";
import { cn } from "@/utils/cn";
import { knownGender } from "@/utils/helper";
import type { GameRequest, GameRequestStatus } from "@/utils/types/game-request";

// Figma 1019:4731 / 1020:5254 / 1020:5626 at the 1072px table: Fan 200, Date 80, Game 264, Rating 136, Requested
// 112, and Actions the rest (280). With less room it never scrolls sideways:
// - 880px up (small laptops): the same table, its fan and game columns narrower with their text wrapping (Rating and
//   Requested keep Figma's widths, so "18 games scored" and the 14px "REQUESTED" title still fit);
// - 600px up (tablets): a card of two lines, the fan beside the game, then rating, date and actions;
// - under 600px (phones): a card with the fan, the game, rating beside date, then the buttons filling a row, and
//   Message in the card's top right corner.
const COLUMNS =
  "grid grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)] @min-[600px]:@max-[880px]:grid-cols-[136px_minmax(0,1fr)_72px_minmax(0,1fr)] @min-[880px]:grid-cols-[minmax(0,4fr)_80px_minmax(0,5fr)_136px_112px_264px] @min-[1072px]:grid-cols-[200px_80px_264px_136px_112px_minmax(280px,1fr)]";

// Text that is cut with "…" in the full table wraps where there is less room.
const WRAP = "@max-[1072px]:whitespace-normal @max-[1072px]:wrap-anywhere";

// Each row and the header sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";

// Figma "Caption Button" (Medium 14/16) for the column titles, "Captions" (Regular 14/19) for the second lines.
const HEAD_TEXT = "text-sm font-medium leading-4 uppercase text-white whitespace-nowrap";
const SMALL = "text-sm leading-[19px] text-[#ffffff99] whitespace-nowrap";

// Tab names: the API's ACCEPTED reads "Approved" (designer note 2).
export const STATUS_LABEL: Record<GameRequestStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Approved",
  REJECTED: "Rejected",
};

// The fifth column: when the fan asked (pending), else when the org decided.
const DATE_HEADER: Record<GameRequestStatus, string> = {
  PENDING: "Requested",
  ACCEPTED: "Approved",
  REJECTED: "Rejected",
};

const HALF_YEAR = 182 * 24 * 3600000;

// "Jan 5", with the year only when the date is more than six months away (so January's games read
// "Jan 11" in December, as in Figma).
function shortDate(d: Date, timeZone?: string) {
  const near = Math.abs(d.getTime() - Date.now()) < HALF_YEAR;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: near ? undefined : "numeric", timeZone });
}

// "Just now", "5m ago", "2h ago", "Yesterday", then "Jan 5".
function timeAgo(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const minutes = Math.floor((Date.now() - d.getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ago`;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return shortDate(d);
}

function decidedOn(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : shortDate(d);
}

// The game's day as Figma's date block ("11" / "JAN" / "MON"), in the venue's time (`start` is its wall clock
// written with a "Z").
function gameDay(game: GameRequest["game"]) {
  const d = new Date(game.start);
  if (Number.isNaN(d.getTime())) return null;
  const part = (options: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { ...options, timeZone: "UTC" }).toUpperCase();
  return { day: part({ day: "numeric" }), month: part({ month: "short" }), weekday: part({ weekday: "short" }) };
}

// "Girls Basketball": the game's gender and sport.
export const teamLabel = (game: GameRequest["game"]) => [knownGender(game.gender), game.sport].filter(Boolean).join(" ");

// Figma's 40px glass icon button (Message) with its 18px icon.
function IconButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <Button
      variant="glass"
      size="icon"
      icon={<Image src={icon} alt="" width={18} height={18} className="size-[18px]" />}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="size-10 px-0 rounded-[10px]"
    />
  );
}

// Figma "Button / Secondary small": 40px, 16px sides, Medium 16/24.
const SMALL_BUTTON = "shrink-0 px-4 whitespace-nowrap @max-[600px]:grow";

// A card has no column titles over it, so the rating and the date carry their own.
function CardLabel({ children }: { children: string }) {
  return <span className="@min-[880px]:hidden text-xs leading-4 text-white/60">{children}</span>;
}

export interface RequestActions {
  onApprove: (r: GameRequest) => void;
  onReject: (r: GameRequest) => void;
  onMessage: (r: GameRequest) => void;
  onViewProfile: (r: GameRequest) => void;
}

interface RowProps extends RequestActions {
  request: GameRequest;
  config: GameRequestConfig;
  context?: RequestContext;
}

function RequestRow({ request: r, config, context, ...actions }: RowProps) {
  const name = r.fan.name?.trim() || r.fan.email || "Fan";
  // Closed once the game is live or played (the API answers 409 then).
  const canAnswer = r.canAnswer !== false;
  const day = gameDay(r.game);
  const games = context?.games;
  const team = teamLabel(r.game);

  return (
    <div className={cn(COLUMNS, "relative min-h-[100px] @min-[1072px]:h-[100px] py-3 @max-[880px]:py-4 @max-[880px]:gap-y-4 bg-[#ffffff0a]", RULE)}>
      {/* FAN: the photo or initials and the underlined name (opens the fan's profile). */}
      <div className="@max-[600px]:col-span-3 @max-[600px]:min-h-10 @max-[600px]:pr-16 @min-[600px]:@max-[880px]:col-span-2 min-w-0 pl-4 pr-2 flex items-center gap-2">
        <ContactAvatar
          name={name}
          src={context?.avatarUrl}
          // Figma: Medium 14/16 initials, set 1px under centre.
          className="bg-[#ffffff1f] shadow-[inset_0px_-1px_0px_0px_#ffffff33] text-sm font-medium leading-4 pt-0.5"
        />
        <Button
          variant="text"
          label={name}
          onClick={() => actions.onViewProfile(r)}
          title={r.fan.email ?? undefined}
          className={cn(
            "min-w-0 h-auto p-0 justify-start text-base font-normal leading-6 text-white hover:text-white/80 underline decoration-solid decoration-from-font [text-underline-position:from-font] truncate block text-left",
            WRAP
          )}
        />
      </div>
      {/* DATE */}
      <div className="px-4 @max-[880px]:pr-0 flex items-center justify-center @max-[880px]:justify-start">
        {/* Figma's 46x76 tile: 4px in, the three lines one under the other. */}
        {day ? <DateBadge spaced day={day.day} month={day.month} weekday={day.weekday} /> : <span className="text-sm text-white/40">—</span>}
      </div>
      {/* GAME: the opponent's logo, "vs Sparks" and "1:00 PM · Girls Basketball". With no opponent logo it shows their
          initials, never the school's own logo (that put our crest on the opponent's side). */}
      <div className="@max-[600px]:col-span-2 min-w-0 pl-4 @max-[880px]:pl-2 pr-2 flex items-center gap-3">
        <TeamAvatar name={r.game.opponent || r.game.title} logo={r.game.opponentLogoUrl} size={32} className="size-8" />
        <div className="min-w-0 flex flex-col gap-1">
          <p className={cn("text-base font-medium leading-6 text-white truncate", WRAP)}>{r.game.opponent ? `vs ${r.game.opponent}` : r.game.title}</p>
          <p className={cn(SMALL, "truncate", WRAP)}>{[venueTime(r.game), team].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {/* RATING: the API has no rating yet, so the figure reads "—" over the games this fan has done. Right-aligned,
          as in Figma. */}
      <div className={cn(
          "@max-[600px]:col-span-2 min-w-0 pl-4 @min-[880px]:@max-[1072px]:pl-2 flex flex-col items-end justify-center text-right @max-[880px]:items-start @max-[880px]:justify-start @max-[880px]:text-left",
          config.ratingInset,
          "@max-[880px]:pr-0"
        )}
      >
        <CardLabel>Rating</CardLabel>
        <p className="text-base font-semibold leading-6 text-white">—</p>
        <p className={SMALL}>
          {games === undefined ? " " : `${games} ${games === 1 ? "game" : "games"} ${config.done}`}
        </p>
      </div>
      {/* REQUESTED / APPROVED / REJECTED */}
      <div className="pl-4 pr-2 @max-[600px]:pl-2 flex items-center @max-[880px]:flex-col @max-[880px]:items-start @max-[880px]:gap-1">
        <CardLabel>{DATE_HEADER[r.status]}</CardLabel>
        <p className="text-sm leading-5 text-white whitespace-nowrap">
          {r.status === "PENDING" ? timeAgo(r.createdAt) : decidedOn(r.reviewedAt)}
        </p>
      </div>
      {/* ACTIONS, right-aligned. Until the game is live a decision can be switched (manager's rule; there is no revoke):
          a pending request gets Approve and Reject, an approved one Reject, a rejected one Approve. Once the game is live
          (canAnswer false) only Message. */}
      <div
        className={cn(
          "@max-[600px]:col-span-3 @min-[600px]:@max-[880px]:col-span-2 px-4 flex items-center justify-end gap-2",
          // On a phone's card, a closed request has no buttons here (Message is in the corner), so no empty line.
          !canAnswer && "@max-[600px]:contents"
        )}
      >
        {canAnswer && r.status !== "ACCEPTED" && (
          <Button
            variant="glass"
            size="compact"
            label="Approve"
            onClick={() => actions.onApprove(r)}
            className={cn(SMALL_BUTTON, "bg-[#63b762] hover:bg-[#6fc46e]")}
          />
        )}
        {canAnswer && r.status !== "REJECTED" && (
          <Button variant="glass" size="compact" label="Reject" onClick={() => actions.onReject(r)} className={SMALL_BUTTON} />
        )}
        <span className="@max-[600px]:absolute @max-[600px]:top-4 @max-[600px]:right-4 shrink-0 flex">
          <IconButton
            icon="/icons/menu/message.svg"
            label={`Message ${r.status === "ACCEPTED" ? config.approvedNoun : "fan"}`}
            onClick={() => actions.onMessage(r)}
          />
        </span>
      </div>
    </div>
  );
}

interface RequestsTableProps extends RequestActions {
  config: GameRequestConfig;
  status: GameRequestStatus;
  rows: GameRequest[];
  context: Record<string, RequestContext>;
  loading: boolean;
  emptyText: string;
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

// Figma requests table (1019:4731, 1020:5254, 1020:5626): Fan, the game's Date, Game, Rating, when it was
// requested (or decided) and the actions, with "Showing 1 to 3 of 3 requests" under it.
export default function RequestsTable({
  config,
  status,
  rows,
  context,
  loading,
  emptyText,
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
  ...actions
}: RequestsTableProps) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col">
      <div className="@container">
        <div>
          <div className={cn(COLUMNS, "h-10 bg-[#ffffff14] @max-[880px]:hidden", RULE)}>
            <div className="pl-4 pr-2 flex items-center">
              <span className={HEAD_TEXT}>Fan</span>
            </div>
            {/* Figma 1020:4882, 1020:5254 and 1020:5626 set the title 16px in, over the centred tile. */}
            <div className="pl-4 pr-2 flex items-center">
              <span className={HEAD_TEXT}>Date</span>
            </div>
            <div className="pl-4 pr-2 flex items-center">
              <span className={HEAD_TEXT}>Game</span>
            </div>
            <div className={cn("pl-4 @max-[1072px]:pl-2 flex items-center justify-end", config.ratingInset)}>
              <span className={HEAD_TEXT}>Rating</span>
            </div>
            <div className="pl-4 pr-2 flex items-center">
              <span className={HEAD_TEXT}>{DATE_HEADER[status]}</span>
            </div>
            <div className="px-4 flex items-center justify-end">
              <span className={HEAD_TEXT}>Actions</span>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader />
            </div>
          ) : rows.length === 0 ? (
            <p className="py-12 text-center text-sm text-white/40">{emptyText}</p>
          ) : (
            rows.map((r) => <RequestRow key={r.id} request={r} config={config} context={context[r.id]} {...actions} />)
          )}
        </div>
      </div>
      {!loading && total > 0 && (
        <Pagination
          page={page}
          pageCount={Math.max(1, pageCount)}
          onChange={onPageChange}
          summary={`Showing ${from} to ${to} of ${total} ${total === 1 ? "request" : "requests"}`}
        />
      )}
    </div>
  );
}
