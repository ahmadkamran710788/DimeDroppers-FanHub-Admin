"use client";

import { useState, type ReactNode } from "react";
import { CircleDot, Inbox } from "lucide-react";
import Button from "@/components/common/button";
import { useAuth } from "@/context/auth";
import { useSetup } from "@/context/setup";
import CardFrame from "@/components/organization/fanhub-ai/card-frame";
import DataTable from "@/components/organization/fanhub-ai/blocks/data-table";
import GameCard from "@/components/organization/fanhub-ai/blocks/game-card";
import RequestRow from "@/components/organization/fanhub-ai/blocks/request-row";
import { isGameItem, summarizeGame } from "@/components/organization/fanhub-ai/game-summary";
import { summarizeItem, summarizeRequest } from "@/components/organization/fanhub-ai/item-summary";
import PickBar from "@/components/organization/fanhub-ai/pick-bar";
import { pickMessage, usePicks } from "@/components/organization/fanhub-ai/use-picks";
import type { AgentOption, AgentOptionAction, OrgListData } from "@/utils/types/organiser-agent";

// Rows (or game cards) shown before "Show more".
const FIRST_ROWS = 6;
const FIRST_GAMES = 4;
// Table rows: Figma 8.2 shows a team list of seven whole.
const FIRST_TABLE_ROWS = 10;

// Older replies (no `canAnswer`): a request still waiting on the organiser gets Accept / Reject.
const WAITING = /pending|request|waiting|new|open/i;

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
  // Under the list, e.g. the Confirm / Cancel of the changes it lists.
  footer?: ReactNode;
}

// ORG_LIST, its design picked by its `kind`: games as game cards, requests as request rows (Accept / Reject,
// several at once), the changes a preview will make as a checklist, anything else as Figma 8.2's table ("Teams (7)"),
// a row with more than its cells opening to show every field.
export default function ListCard({ data, onAsk, picks, hideEmpty = false, footer }: ListCardProps) {
  const items = Array.isArray(data.items) ? data.items : [];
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
  const table = !games && !requests && !changes;
  const first = games ? FIRST_GAMES : changes ? items.length : table ? FIRST_TABLE_ROWS : FIRST_ROWS;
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
      <div className="w-full flex items-center gap-3 rounded-[8px] border border-dashed border-[#ffffff1a] p-4">
        <Inbox className="size-5 shrink-0 text-[#ffffff99]" aria-hidden="true" />
        <span className="flex flex-col">
          <span className="text-sm leading-5 font-semibold text-white break-words">{title}</span>
          <span className="text-sm leading-[19px] text-[#ffffff80]">Nothing here right now.</span>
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
      title={`${title} (${total.toLocaleString("en-US")})`}
      subtitle={data.summary}
      aside={
        total > items.length && (
          <span className="shrink-0 text-sm leading-4 text-[#ffffff80]">{`${items.length.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} shown`}</span>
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
        <DataTable items={shown} zone={zone} />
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
          className="self-start px-0 text-sm font-medium leading-5 text-white/70 hover:text-white"
        />
      )}
      {footer}
    </CardFrame>
  );
}
