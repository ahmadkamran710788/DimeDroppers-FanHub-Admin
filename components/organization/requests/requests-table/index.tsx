"use client";

import Image from "next/image";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import RowActionsMenu, { type RowAction } from "@/components/common/row-actions-menu";
import StatusPill from "@/components/common/status-pill";
import ContactAvatar from "@/components/organization/messages/contact-avatar";
import type { GameRequestConfig } from "@/components/organization/requests/config";
import type { RequestContext } from "@/components/organization/requests/use-request-context";
import { venueTime } from "@/components/organization/schedule/game-date";
import { cn } from "@/utils/cn";
import { knownGender } from "@/utils/helper";
import type { GameRequest, GameRequestStatus } from "@/utils/types/game-request";

// Figma 4.1 column widths at the 1072px table: Fan 262, Game 272, Team 160, Requested 120, Status 104 and
// Actions 154. The three text columns share any extra width in the same proportions.
const COLUMNS = "grid grid-cols-[minmax(262px,262fr)_minmax(272px,272fr)_minmax(160px,160fr)_120px_104px_154px]";

// Each row and the header sit on a 1px bottom rule (Figma's inset shadow).
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";

const HEAD_TEXT = "text-xs font-semibold leading-4 uppercase text-white whitespace-nowrap";
const CELL_TEXT = "text-xs font-medium leading-4 text-white";

// Tab names: the API's ACCEPTED reads "Approved" (designer note 2).
export const STATUS_LABEL: Record<GameRequestStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Approved",
  REJECTED: "Rejected",
};

// Figma status badges: a 20% tint with lighter text. Rejected isn't drawn; it follows the same recipe in red.
const STATUS_TINT: Record<GameRequestStatus, { fill: string; text: string }> = {
  PENDING: { fill: "bg-[#f5a82e33]", text: "text-[#ffc766]" },
  ACCEPTED: { fill: "bg-[#33cc7333]", text: "text-[#73e599]" },
  REJECTED: { fill: "bg-[#f05c5c33]", text: "text-[#ff9494]" },
};

// The date column: when the fan asked (pending), else when the org decided.
const DATE_HEADER: Record<GameRequestStatus, string> = {
  PENDING: "Requested",
  ACCEPTED: "Approved",
  REJECTED: "Rejected",
};

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

const menuIcon = (name: string) => <Image src={`/icons/menu/${name}.svg`} alt="" width={16} height={16} className="size-4" />;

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

// "Jan 11 · 1:00 PM" in the venue's time (`start` is its wall clock written with a "Z").
function gameWhen(game: GameRequest["game"]) {
  const d = new Date(game.start);
  if (Number.isNaN(d.getTime())) return "—";
  return `${shortDate(d, "UTC")} · ${venueTime(game)}`;
}

// "Girls Basketball": the game's gender and sport, as Figma's Team column.
export const teamLabel = (game: GameRequest["game"]) => [knownGender(game.gender), game.sport].filter(Boolean).join(" ");

export interface RequestActions {
  onApprove: (r: GameRequest) => void;
  onReject: (r: GameRequest) => void;
  onRevoke: (r: GameRequest) => void;
  onMessage: (r: GameRequest) => void;
  onViewProfile: (r: GameRequest) => void;
  onViewUploads: (r: GameRequest) => void;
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
  const videographer = config.role === "Videographer";
  const tint = STATUS_TINT[r.status];

  // One primary action per row (designer note 5): Approve for pending (and rejected) requests, the rest in
  // the menu. The destructive item sits under a divider.
  const items: RowAction[] =
    r.status === "ACCEPTED"
      ? [
          videographer
            ? { label: "View Uploads In Media", icon: menuIcon("image"), onSelect: () => actions.onViewUploads(r) }
            : { label: "View Fan Profile", icon: menuIcon("eye"), onSelect: () => actions.onViewProfile(r) },
          { label: `Message ${capitalize(config.approvedNoun)}`, icon: menuIcon("message"), onSelect: () => actions.onMessage(r) },
          ...(canAnswer
            ? [{ label: "Revoke Approval", icon: menuIcon("x-circle"), variant: "destructive" as const, onSelect: () => actions.onRevoke(r) }]
            : []),
        ]
      : [
          { label: "View Fan Profile", icon: menuIcon("eye"), onSelect: () => actions.onViewProfile(r) },
          { label: "Message Fan", icon: menuIcon("message"), onSelect: () => actions.onMessage(r) },
          ...(canAnswer && r.status === "PENDING"
            ? [{ label: "Reject Request", icon: menuIcon("x-circle"), variant: "destructive" as const, onSelect: () => actions.onReject(r) }]
            : []),
        ];

  return (
    <div className={cn(COLUMNS, "min-h-[73px] bg-[#ffffff0a]", RULE)}>
      {/* FAN */}
      <div className="min-w-0 pl-4 pr-2 py-4 flex items-center gap-2">
        <ContactAvatar
          name={name}
          src={context?.avatarUrl}
          className="bg-[#ffffff1f] shadow-[inset_0px_-1px_0px_0px_#ffffff33] leading-normal"
        />
        <div className="flex-1 min-w-0 flex flex-col gap-1 text-xs text-white">
          <p className="font-semibold leading-[18px] truncate" title={r.fan.email ?? undefined}>
            {name}
          </p>
          {/* Kept one line tall while the fan's link to the team loads, so the row doesn't jump. */}
          <p className="min-h-[19px] leading-[19px] opacity-40 truncate">{context?.context}</p>
        </div>
      </div>
      {/* GAME */}
      <div className="min-w-0 px-2 py-4 flex flex-col justify-center gap-1 text-xs text-white">
        <p className="font-semibold leading-[18px] truncate">{gameWhen(r.game)}</p>
        <p className="leading-[19px] opacity-40 truncate">{r.game.opponent ? `vs. ${r.game.opponent}` : r.game.title}</p>
      </div>
      {/* TEAM */}
      <div className="min-w-0 px-2 py-4 flex items-center">
        <p className={cn(CELL_TEXT, "truncate")}>{teamLabel(r.game) || "—"}</p>
      </div>
      {/* REQUESTED / APPROVED / REJECTED */}
      <div className="px-2 py-4 flex items-center">
        <p className={cn(CELL_TEXT, "whitespace-nowrap")}>{r.status === "PENDING" ? timeAgo(r.createdAt) : decidedOn(r.reviewedAt)}</p>
      </div>
      {/* STATUS */}
      <div className="px-2 py-4 flex items-center">
        <StatusPill label={STATUS_LABEL[r.status]} color={cn(tint.fill, RULE)} textClassName={tint.text} />
      </div>
      {/* ACTIONS: Figma lets the Approve button run 5px into the status column, so the cell overflows to the left. */}
      <div className="pr-4 py-4 flex items-center justify-end gap-2">
        {canAnswer && r.status !== "ACCEPTED" && (
          <Button variant="glass" size="compact" label="Approve" onClick={() => actions.onApprove(r)} className="shrink-0" />
        )}
        <RowActionsMenu ariaLabel={`Actions for ${name}'s request`} items={items} className="aria-expanded:border-white" />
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

// Figma 4.1–5.2 requests table: Fan, Game, Team, the request (or decision) date, Status and the row actions,
// with "Showing 1 to 3 of 3 requests" under it.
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
      <div className="overflow-x-auto">
        <div className="min-w-[1072px]">
          <div className={cn(COLUMNS, "h-10 bg-[#ffffff14]", RULE)}>
            <div className="pl-4 pr-2 flex items-center">
              <span className={HEAD_TEXT}>Fan</span>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>Game</span>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>Team</span>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>{DATE_HEADER[status]}</span>
            </div>
            <div className="px-2 flex items-center">
              <span className={HEAD_TEXT}>Status</span>
            </div>
            <div className="pl-2 pr-4 flex items-center justify-end">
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
