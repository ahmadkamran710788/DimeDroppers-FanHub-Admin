"use client";

import { useState } from "react";
import { CalendarClock, ChevronDown, ClipboardList, Inbox, Video, type LucideIcon } from "lucide-react";
import Button from "@/components/common/button";
import TeamAvatar from "@/components/common/team-avatar";
import { useAuth } from "@/context/auth";
import { useSetup } from "@/context/setup";
import CardFrame from "@/components/organization/fanhub-ai/card-frame";
import GameCard from "@/components/organization/fanhub-ai/blocks/game-card";
import { isGameItem, summarizeGame } from "@/components/organization/fanhub-ai/game-summary";
import { summarizeItem } from "@/components/organization/fanhub-ai/item-summary";
import KeyValueList from "@/components/organization/fanhub-ai/key-value-list";
import ProgressBar from "@/components/organization/fanhub-ai/progress-bar";
import StatusChip from "@/components/organization/fanhub-ai/status-chip";
import type { OrgListData } from "@/utils/types/organiser-agent";
import { cn } from "@/utils/cn";

// Rows (or game cards) shown before "Show all".
const FIRST_ROWS = 6;
const FIRST_GAMES = 4;

// A request still waiting on the organiser: it gets Accept / Reject.
const WAITING = /pending|request|waiting|new|open/i;

// An icon for the role a tag names.
const ROLE_ICON: [RegExp, LucideIcon][] = [
  [/video/i, Video],
  [/score/i, ClipboardList],
];
const roleIcon = (tag: string) => ROLE_ICON.find(([words]) => words.test(tag))?.[1] ?? null;

interface ListCardProps {
  data: OrgListData;
  // Set on the newest reply: buttons on the cards ask the agent in a message of their own.
  onAsk?: (text: string) => void;
}

// ORG_LIST. Games as game cards; anything else as row cards (avatar, title, when, status, its headline number,
// a goal's progress bar and a few details), a row with more than fits opening to show every field. Requests
// waiting on the organiser get Accept / Reject.
export default function ListCard({ data, onAsk }: ListCardProps) {
  const items = Array.isArray(data.items) ? data.items : [];
  const [openRow, setOpenRow] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const { org } = useAuth();
  const { savedSchool } = useSetup();

  const more = typeof data.more === "number" && data.more > 0 ? data.more : 0;
  const title = data.title || "Results";
  const games = items.length > 0 && items.every(isGameItem);
  const first = games ? FIRST_GAMES : FIRST_ROWS;
  const shown = showAll ? items : items.slice(0, first);
  const requests = /request/i.test(title);

  if (items.length === 0) {
    return (
      <div className="w-full flex items-center gap-3 rounded-[12px] border border-dashed border-white/20 p-3.5">
        <Inbox className="size-5 shrink-0 text-white/60" aria-hidden="true" />
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-white break-words">{title}</span>
          <span className="text-xs text-white/60">Nothing here right now.</span>
        </span>
      </div>
    );
  }

  const orgSide = { name: savedSchool?.name || org?.name || "Us", logo: savedSchool?.logoUrl ?? null };

  return (
    <CardFrame
      title={title}
      aside={more > 0 && <span className="text-[11px] text-white/50">{`${more.toLocaleString("en-US")} more not shown`}</span>}
    >
      {games ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {shown.map((item, index) => (
            <GameCard key={typeof item.id === "string" ? item.id : index} game={summarizeGame(item, orgSide)} onAsk={onAsk} />
          ))}
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {shown.map((item, index) => {
            const row = summarizeItem(item);
            const open = openRow === index;
            const game = typeof item.game === "string" ? item.game : null;
            const canAnswer = requests && !!onAsk && !!row.status && WAITING.test(row.status);
            const TagIcon = row.tag ? roleIcon(row.tag) : null;
            const request = `${row.title}’s ${row.tag ? `${row.tag.toLowerCase()} ` : ""}request${game ? ` for ${game}` : ""}`;
            const content = (
              <>
                <span className="w-full flex items-start gap-3">
                  <TeamAvatar name={row.avatarName} logo={row.imageUrl} size={36} className="size-9" />
                  <span className="min-w-0 flex-1 flex flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-sm font-semibold text-white break-words">{row.title}</span>
                      {row.tag && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#8b6dff]/40 bg-[#8b6dff]/15 px-2 py-0.5 text-[11px] font-medium text-[#d9ccff]">
                          {TagIcon && <TagIcon className="size-3" aria-hidden="true" />}
                          {row.tag}
                        </span>
                      )}
                    </span>
                    {row.when && (
                      <span className="flex items-center gap-1 text-xs text-white/60">
                        <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
                        {row.when}
                      </span>
                    )}
                    {row.details.length > 0 && (
                      <span className="flex flex-wrap gap-1.5">
                        {row.details.map((d) => (
                          <span key={d.label} className="rounded-[4px] bg-white/5 px-1.5 py-0.5 text-[11px] text-white/60 break-all">
                            <span className="text-white/45">{d.label}:</span> {d.value}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className={cn("shrink-0 flex flex-col items-end gap-1.5", canAnswer && "sr-only")}>
                    {row.status && <StatusChip status={row.status} />}
                    {row.metric && row.metric.value !== "—" && (
                      <span className="text-right">
                        <span className="block text-base font-bold leading-none text-white tabular-nums">{row.metric.value}</span>
                        <span className="text-[10px] uppercase tracking-[1px] text-white/50">{row.metric.label}</span>
                      </span>
                    )}
                  </span>
                  {row.hasHidden && (
                    <ChevronDown
                      className={cn("size-4 shrink-0 self-center text-white/40 transition-transform", open && "rotate-180")}
                      aria-hidden="true"
                    />
                  )}
                </span>
                {row.progress && <ProgressBar progress={row.progress} label={row.progress.label} className="w-full pl-12" />}
              </>
            );
            const areaClass = "min-w-0 flex-1 flex flex-col gap-2.5 text-left";
            return (
              <li key={typeof item.id === "string" ? item.id : index} className="flex flex-col">
                <div
                  className={cn(
                    "w-full flex flex-col sm:flex-row sm:items-center gap-3 rounded-[12px] border border-white/10 bg-white/[0.04] p-3.5 transition-colors",
                    row.hasHidden && "hover:border-white/25",
                    open && "rounded-b-none border-white/25"
                  )}
                >
                  {row.hasHidden ? (
                    // A whole clickable row (opens its details), not an action button.
                    <button type="button" aria-expanded={open} onClick={() => setOpenRow(open ? null : index)} className={areaClass}>
                      {content}
                    </button>
                  ) : (
                    <div className={areaClass}>{content}</div>
                  )}
                  {/* Beside the row, not in it: the row itself may be a button. */}
                  {canAnswer && (
                    <span className="shrink-0 flex gap-2 pl-12 sm:pl-0">
                      <Button
                        variant="cta"
                        size="sm"
                        label="Accept"
                        onClick={() => onAsk(`Accept ${request}`)}
                        className="h-9 px-5 text-sm"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        label="Reject"
                        onClick={() => onAsk(`Reject ${request}`)}
                        className="h-9 px-5 text-sm"
                      />
                    </span>
                  )}
                </div>
                {open && (
                  <KeyValueList
                    values={Object.fromEntries(Object.entries(item).filter(([key]) => key !== "id"))}
                    className="rounded-b-[12px] border border-t-0 border-white/25 bg-black/30 px-3.5 py-3"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
      {items.length > first && (
        <Button
          variant="text"
          size="sm"
          label={showAll ? "Show fewer" : `Show all ${items.length}`}
          onClick={() => setShowAll((all) => !all)}
          className="self-start px-0 text-[#b9a6ff] hover:text-white"
        />
      )}
    </CardFrame>
  );
}
