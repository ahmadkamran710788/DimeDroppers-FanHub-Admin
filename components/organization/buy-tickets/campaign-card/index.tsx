"use client";

import { Fragment, useState } from "react";
import Button from "@/components/common/button";
import EmptyState from "@/components/common/empty-state";
import ExpandToggle from "@/components/common/expand-toggle";
import Loader from "@/components/common/loader";
import StatusPill from "@/components/common/status-pill";
import ViewSwitcher, { type ListView } from "@/components/common/view-switcher";
import { CAMPAIGN_CHIP, plural } from "@/components/organization/buy-tickets/data";
import { cn } from "@/utils/cn";
import { formatMoney } from "@/utils/helper";
import type { TicketCampaign } from "@/utils/types/tickets";

interface CampaignCardProps {
  campaigns: TicketCampaign[];
  loading: boolean;
  onEdit: (campaign: TicketCampaign) => void;
  onCreate: () => void;
}

// Figma's "Button / Secondary small": 40px, 24px in, Inter Medium 16/24 on 25% light glass.
const EDIT_BUTTON = "shrink-0 px-6";

const count = (n: number) => n.toLocaleString("en-US");
const ticketTypesOf = (c: TicketCampaign) => [...c.ticketTypes].sort((a, b) => a.sortOrder - b.sortOrder);

// One campaign (Figma 10.1 "Campaign · …"): its name with its status chip right after it and Edit at the end, its
// ticket types (tickets per game and price) and its sales line.
function Campaign({ campaign, onEdit }: { campaign: TicketCampaign; onEdit: () => void }) {
  const chip = CAMPAIGN_CHIP[campaign.status];
  const { ticketsSold, grossSales, ticketsScanned } = campaign.sales;
  return (
    <div className="min-w-0 rounded-[8px] border border-[#ffffff1a] p-4 flex flex-col gap-4">
      <div className="flex items-center max-sm:items-start gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-2 max-sm:flex-col max-sm:items-start max-sm:gap-1">
          <span className="min-w-0 max-sm:max-w-full sm:truncate text-base font-semibold leading-6 text-white" title={campaign.title}>
            {campaign.title}
          </span>
          <StatusPill label={chip.label} color={chip.color} textClassName={chip.text} />
        </div>
        <Button variant="glass" size="compact" label="Edit" onClick={onEdit} aria-label={`Edit ${campaign.title}`} className={EDIT_BUTTON} />
      </div>

      <ul className="flex flex-col">
        {ticketTypesOf(campaign).map((t) => (
          <li key={t.id} className="flex items-center gap-2 max-sm:flex-wrap max-sm:justify-between max-sm:gap-y-0.5 py-2 border-b border-[#ffffff14]">
            <span className="flex-1 max-sm:basis-full min-w-0 sm:truncate text-sm leading-5 text-white" title={t.title}>
              {t.title}
            </span>
            <span className="shrink-0 text-sm leading-[19px] text-[#ffffff99] whitespace-nowrap">{`${count(t.quantityPerGame)} per game`}</span>
            <span className="shrink-0 min-w-14 text-right text-base font-semibold leading-6 text-white whitespace-nowrap">
              {formatMoney(t.price)}
            </span>
          </li>
        ))}
      </ul>

      <p className="text-sm leading-[19px] text-[#ffffff99]">
        {`${plural(campaign.gamesCount, "game")} · ${plural(ticketsSold, "ticket")} sold · ${formatMoney(grossSales)} · ${count(ticketsScanned)} scanned`}
      </p>
    </div>
  );
}

// Figma 10.1d "Campaigns as table": the campaign (with its Row expand) takes what the fixed columns leave, 240px at
// 1440. Header labels Inter Medium 14/16 at 70% on an 8% fill, rows on 4% over a 1px rule. The numbers are
// right-aligned 24px in. With less than 800px of room each row becomes a card (globals.css).
const ROW_COLUMNS = "grid grid-cols-[minmax(160px,1fr)_104px_152px_96px_136px_120px_112px_112px] min-w-[992px]";
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
const HEAD = "px-2 py-3 text-sm font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap";
const NUMBER = "pl-2 pr-6 py-4 flex items-center justify-end text-sm leading-5 text-white whitespace-nowrap";
// The expanded campaign's ticket types (Figma "Expanded · Ticket types"): Ticket, then Per game and Price 160px each.
const TYPE_COLUMNS = "grid grid-cols-[minmax(0,1fr)_160px_160px] @max-[480px]/types:grid-cols-[minmax(0,1fr)_80px_80px]";
const TYPE_NUMBER = "pl-2 pr-6 @max-[480px]/types:pr-4 text-right";

// "$20–$50" for a campaign's ticket prices; one price when they're all the same.
function priceRange(types: TicketCampaign["ticketTypes"]) {
  if (types.length === 0) return "";
  const prices = types.map((t) => t.price);
  const [min, max] = [Math.min(...prices), Math.max(...prices)];
  return min === max ? formatMoney(min) : `${formatMoney(min)}–${formatMoney(max)}`;
}

function TicketTypes({ types }: { types: TicketCampaign["ticketTypes"] }) {
  return (
    <div className="col-span-full p-6 max-sm:p-4 bg-[#ffffff0a] shadow-[inset_0px_-1px_0px_0px_#ffffff33]">
      <div className="@container/types">
        <div className={cn(TYPE_COLUMNS, "h-10 items-center bg-[#ffffff14]", RULE)}>
          <span className={cn(HEAD, "pl-4")}>Ticket</span>
          <span className={cn(HEAD, TYPE_NUMBER)}>Per game</span>
          <span className={cn(HEAD, TYPE_NUMBER)}>Price</span>
        </div>
        {types.length === 0 && <p className="py-4 pl-4 text-sm leading-5 text-[#ffffff99]">No ticket types yet.</p>}
        {types.map((t) => (
          <div key={t.id} className={cn(TYPE_COLUMNS, "py-4 items-center bg-[#ffffff0a] text-sm leading-5 text-white", RULE)}>
            <span className="min-w-0 pl-4 pr-2 truncate" title={t.title}>
              {t.title}
            </span>
            <span className={TYPE_NUMBER}>{count(t.quantityPerGame)}</span>
            <span className={TYPE_NUMBER}>{formatMoney(t.price)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CampaignRows({ campaigns, onEdit }: { campaigns: TicketCampaign[]; onEdit: (campaign: TicketCampaign) => void }) {
  // The first campaign starts open, as Figma draws it.
  const [open, setOpen] = useState<Set<string>>(() => new Set(campaigns[0] ? [campaigns[0].id] : []));
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  return (
    <div className="overflow-x-auto" data-stack="wide">
      <div className={ROW_COLUMNS} data-table>
        <div data-head className={cn("col-span-full grid grid-cols-subgrid h-10 items-center bg-[#ffffff14]", RULE)}>
          <span className={cn(HEAD, "pl-4")}>Campaign</span>
          <span className={HEAD}>Status</span>
          <span className={HEAD}>Ticket types</span>
          <span className={cn(HEAD, "pr-6 text-right")}>Games</span>
          <span className={cn(HEAD, "pr-6 text-right")}>Tickets sold</span>
          <span className={cn(HEAD, "pr-6 text-right")}>Revenue</span>
          <span className={cn(HEAD, "pr-6 text-right")}>Scanned</span>
          <span className={cn(HEAD, "pr-4 text-right")}>Actions</span>
        </div>
        {campaigns.map((c) => {
          const chip = CAMPAIGN_CHIP[c.status];
          const types = ticketTypesOf(c);
          const expanded = open.has(c.id);
          return (
            <Fragment key={c.id}>
              <div
                data-row
                // A click anywhere on the row (but its buttons) opens its ticket types, like the games table.
                onClick={(e) => {
                  if (!(e.target as HTMLElement).closest("button")) toggle(c.id);
                }}
                className={cn("col-span-full grid grid-cols-subgrid bg-[#ffffff0a] cursor-pointer", RULE)}
              >
                <div data-main className="min-w-0 pl-4 pr-2 py-4 flex items-center gap-3">
                  <ExpandToggle expanded={expanded} onToggle={() => toggle(c.id)} label="ticket types" />
                  <span className="min-w-0 text-base font-medium leading-6 text-white truncate" title={c.title}>
                    {c.title}
                  </span>
                </div>
                <div data-label="Status" className="px-2 py-4 flex items-center">
                  <StatusPill label={chip.label} color={chip.color} textClassName={chip.text} />
                </div>
                <div data-label="Ticket types" className="min-w-0 px-2 py-4 flex flex-col justify-center gap-1 text-sm whitespace-nowrap">
                  <span className="leading-5 text-white">{plural(types.length, "type")}</span>
                  {types.length > 0 && <span className="leading-[19px] text-white opacity-60">{priceRange(types)}</span>}
                </div>
                <div data-label="Games" className={NUMBER}>
                  {count(c.gamesCount)}
                </div>
                <div data-label="Tickets sold" className={NUMBER}>
                  {count(c.sales.ticketsSold)}
                </div>
                <div data-label="Revenue" className={NUMBER}>
                  {formatMoney(c.sales.grossSales)}
                </div>
                <div data-label="Scanned" className={NUMBER}>
                  {count(c.sales.ticketsScanned)}
                </div>
                <div data-menu className="pl-2 pr-4 py-4 flex items-center justify-end">
                  <Button variant="glass" size="compact" label="Edit" onClick={() => onEdit(c)} aria-label={`Edit ${c.title}`} className={EDIT_BUTTON} />
                </div>
              </div>
              {expanded && <TicketTypes types={types} />}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

// Figma 10.1 "Ticket campaigns": every ticket campaign, as cards (two to a row on wide screens) or as rows.
export default function CampaignCard({ campaigns, loading, onEdit, onCreate }: CampaignCardProps) {
  const [view, setView] = useState<ListView>("cards");
  const hasCampaigns = !loading && campaigns.length > 0;
  return (
    <section className="rounded-[8px] p-4 lg:p-6 flex flex-col gap-6 bg-[#ffffff0f] isolate">
      <div className="flex items-center gap-4">
        <h3 className="flex-1 min-w-0 font-display font-extrabold text-[28px] leading-9 uppercase text-white">
          {`Ticket campaigns${campaigns.length ? ` (${campaigns.length})` : ""}`}
        </h3>
        {hasCampaigns && <ViewSwitcher value={view} onChange={setView} />}
      </div>

      {loading ? (
        <Loader className="mx-auto my-4" />
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon="/icons/nav/tag.svg"
          iconSize={24}
          size="sm"
          title="No campaigns yet"
          description="Create a campaign to start selling tickets for your games."
          action={<Button variant="glass" size="compact" label="Create Campaign" onClick={onCreate} className={EDIT_BUTTON} />}
        />
      ) : view === "rows" ? (
        <CampaignRows campaigns={campaigns} onEdit={onEdit} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
          {campaigns.map((c) => (
            <Campaign key={c.id} campaign={c} onEdit={() => onEdit(c)} />
          ))}
        </div>
      )}
    </section>
  );
}
