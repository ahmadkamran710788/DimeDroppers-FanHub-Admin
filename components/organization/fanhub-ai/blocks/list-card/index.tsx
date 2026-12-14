"use client";

import { useState } from "react";
import { CalendarClock, ChevronDown, CircleDot, ClipboardList, Inbox, Video, type LucideIcon } from "lucide-react";
import Button from "@/components/common/button";
import TeamAvatar from "@/components/common/team-avatar";
import { useAuth } from "@/context/auth";
import { useSetup } from "@/context/setup";
import CardFrame from "@/components/organization/fanhub-ai/card-frame";
import GameCard from "@/components/organization/fanhub-ai/blocks/game-card";
import RequestRow from "@/components/organization/fanhub-ai/blocks/request-row";
import { isGameItem, summarizeGame } from "@/components/organization/fanhub-ai/game-summary";
import { summarizeItem, summarizeRequest } from "@/components/organization/fanhub-ai/item-summary";
import KeyValueList from "@/components/organization/fanhub-ai/key-value-list";
import PickBar from "@/components/organization/fanhub-ai/pick-bar";
import ProgressBar from "@/components/organization/fanhub-ai/progress-bar";
import StatusChip from "@/components/organization/fanhub-ai/status-chip";
import { pickMessage, usePicks } from "@/components/organization/fanhub-ai/use-picks";
import type { AgentOption, AgentOptionAction, OrgListData } from "@/utils/types/organiser-agent";
import { cn } from "@/utils/cn";

// Rows (or game cards) shown before "Show more".
const FIRST_ROWS = 6;
const FIRST_GAMES = 4;

// Older replies (no `canAnswer`): a request still waiting on the organiser gets Accept / Reject.
const WAITING = /pending|request|waiting|new|open/i;

// An icon for the role a tag names.
const ROLE_ICON: [RegExp, LucideIcon][] = [
  [/video/i, Video],
  [/score/i, ClipboardList],
];
const roleIcon = (tag: string) => ROLE_ICON.find(([words]) => words.test(tag))?.[1] ?? null;

// The same reply's choices for a requests list (FANHUB_AI_RESPONSES_PANEL_UPDATE.md §7): one option per request
// ("pick-<request id>") and the buttons to send them with. Accept / Reject then act on the request directly.
export interface RequestPicks {
  options: Record<string, AgentOption>;
  actions: AgentOptionAction[];
  onPickMany: (optionIds: string[], actionId: string | null, text: string) => void;
}

interface ListCardProps {
  data: OrgListData;
  // Set on the newest reply: buttons on the cards ask the agent in a message of their own.
  onAsk?: (text: string) => void;
  // Set when the reply offers the requests as choices to answer together.
  picks?: RequestPicks | null;
  // The reply's text already says the list is empty ("You don't have any pending requests"): no empty card.
  hideEmpty?: boolean;
}

// ORG_LIST, its design picked by its `kind`: games as game cards, requests as request rows (Accept / Reject,
// several at once), the changes a preview will make as a checklist, anything else as row cards (avatar, title,
// when, status, its headline number, a goal's progress bar and a few details), a row with more than fits opening
// to show every field.
export default function ListCard({ data, onAsk, picks, hideEmpty = false }: ListCardProps) {
  const items = Array.isArray(data.items) ? data.items : [];
  const [openRow, setOpenRow] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const { org } = useAuth();
  const { savedSchool } = useSetup();

  const kind = data.kind ?? null;
  const zone = typeof data.timezone === "string" && data.timezone ? data.timezone : null;
  const title = data.title || "Results";
  const more = typeof data.more === "number" && data.more > 0 ? data.more : 0;
  const total = typeof data.total === "number" ? Math.max(data.total, items.length) : items.length + more;
  // The kind decides; older replies (no kind) are read from their fields and title.
  const requests = kind ? kind === "requests" : /request/i.test(title);
  const changes = kind === "changes";
  const games = !requests && kind !== "ticket_games" && (kind === "games" || (items.length > 0 && items.every(isGameItem)));
  const first = games ? FIRST_GAMES : changes ? items.length : FIRST_ROWS;
  const shown = showAll ? items : items.slice(0, first);

  // The requests that can be answered here, and those of them that can be ticked to answer together.
  const requestRows = requests ? items.map((item) => summarizeRequest(item, zone)) : [];
  const answerable = (index: number) => {
    const row = requestRows[index];
    return !!row && (row.canAnswer ?? (!!row.status && WAITING.test(row.status)));
  };
  const optionOf = (index: number) => {
    const id = requestRows[index]?.id;
    return id && picks ? (picks.options[`pick-${id}`] ?? null) : null;
  };
  // Only waiting requests are ticked: "Accept (2)" / "Reject (2)" never turn an answered one over.
  const tickable = (index: number) => answerable(index) && requestRows[index].decisions.length > 1;
  const pickable = onAsk && picks ? requestRows.flatMap((_, i) => (tickable(i) && optionOf(i) ? [optionOf(i)!.id] : [])) : [];
  const ticks = usePicks(pickable);

  if (items.length === 0) {
    if (hideEmpty) return null;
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

  // Accept / Reject on one request: straight to its preview when the reply offers it as a choice, else asked
  // in a sentence.
  const answer = (index: number, decision: "accept" | "reject") => {
    const row = requestRows[index];
    const option = optionOf(index);
    const action = picks?.actions.find((a) => a.id.toLowerCase() === decision || a.label.toLowerCase() === decision);
    if (option && action && picks) {
      picks.onPickMany([option.id], action.id, `${action.label} ${option.label}`);
      return;
    }
    const verb = decision === "accept" ? "Accept" : "Reject";
    const what = [row.tag?.toLowerCase(), "request"].filter(Boolean).join(" ");
    onAsk?.(`${verb} ${row.name}’s ${what}${row.game ? ` for ${row.game}` : ""}`);
  };

  const sendTicked = (actionId: string | null) => {
    if (!picks) return;
    const labels = ticks.picked.map((id) => Object.values(picks.options).find((o) => o.id === id)?.label ?? "");
    const action = picks.actions.find((a) => a.id === actionId)?.label ?? null;
    picks.onPickMany(ticks.picked, actionId, pickMessage(action, labels.filter(Boolean)));
  };

  return (
    <CardFrame
      title={title}
      subtitle={data.summary}
      aside={
        total > items.length && (
          <span className="shrink-0 text-[11px] text-white/50">{`${items.length.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} shown`}</span>
        )
      }
    >
      {changes ? (
        <ul className="flex flex-col gap-2">
          {items.map((item, index) => (
            <li key={typeof item.id === "string" ? item.id : index} className="flex items-start gap-2.5 text-sm text-white">
              <CircleDot className="size-4 shrink-0 mt-0.5 text-[#b9a6ff]" aria-hidden="true" />
              <span className="break-words">{typeof item.change === "string" ? item.change : summarizeItem(item, zone).title}</span>
            </li>
          ))}
        </ul>
      ) : games ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {shown.map((item, index) => (
            <GameCard
              key={typeof item.id === "string" ? item.id : index}
              game={summarizeGame(item, orgSide, zone)}
              onAsk={onAsk}
            />
          ))}
        </div>
      ) : requests ? (
        <ul className="flex flex-col gap-2">
          {shown.map((item, index) => {
            const option = optionOf(index);
            const canAnswer = !!onAsk && answerable(index);
            return (
              <RequestRow
                key={typeof item.id === "string" ? item.id : index}
                request={requestRows[index]}
                pick={canAnswer && tickable(index) && option ? { checked: ticks.isPicked(option.id), onToggle: () => ticks.toggle(option.id) } : null}
                onAnswer={canAnswer ? (decision) => answer(index, decision) : null}
              />
            );
          })}
        </ul>
      ) : (
        <ul className="flex flex-col gap-2">
          {shown.map((item, index) => {
            const row = summarizeItem(item, zone);
            const open = openRow === index;
            const TagIcon = row.tag ? roleIcon(row.tag) : null;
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
                  <span className="shrink-0 flex flex-col items-end gap-1.5">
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
            const areaClass = cn(
              "w-full flex flex-col gap-2.5 rounded-[12px] border border-white/10 bg-white/[0.04] p-3.5 text-left transition-colors",
              row.hasHidden && "hover:border-white/25",
              open && "rounded-b-none border-white/25"
            );
            return (
              <li key={typeof item.id === "string" ? item.id : index} className="flex flex-col">
                {row.hasHidden ? (
                  // A whole clickable row (opens its details), not an action button.
                  <button type="button" aria-expanded={open} onClick={() => setOpenRow(open ? null : index)} className={areaClass}>
                    {content}
                  </button>
                ) : (
                  <div className={areaClass}>{content}</div>
                )}
                {open && (
                  <KeyValueList
                    values={Object.fromEntries(Object.entries(item).filter(([key]) => key !== "id"))}
                    zone={zone}
                    className="rounded-b-[12px] border border-t-0 border-white/25 bg-black/30 px-3.5 py-3"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
      {requests && pickable.length > 1 && picks && (
        <PickBar
          count={ticks.picked.length}
          total={pickable.length}
          actions={picks.actions}
          onAction={sendTicked}
          onToggleAll={ticks.toggleAll}
          className="pt-1"
        />
      )}
      {items.length > first && (
        <Button
          variant="text"
          size="sm"
          label={showAll ? "Show fewer" : `Show ${items.length - first} more`}
          onClick={() => setShowAll((all) => !all)}
          className="self-start px-0 text-[#b9a6ff] hover:text-white"
        />
      )}
    </CardFrame>
  );
}
