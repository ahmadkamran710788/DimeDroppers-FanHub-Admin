"use client";

import Button from "@/components/common/button";
import EmptyState from "@/components/common/empty-state";
import Loader from "@/components/common/loader";
import StatusPill from "@/components/common/status-pill";
import { CAMPAIGN_CHIP, plural } from "@/components/organization/buy-tickets/data";
import { formatMoney } from "@/utils/helper";
import type { TicketCampaign } from "@/utils/types/tickets";

interface CampaignCardProps {
  campaigns: TicketCampaign[];
  loading: boolean;
  onEdit: (campaign: TicketCampaign) => void;
  onCreate: () => void;
}

// One campaign (Figma 10.1 "Campaign · …"): its name and status with Edit, its ticket types (tickets per game and
// price) and its sales line.
function Campaign({ campaign, onEdit }: { campaign: TicketCampaign; onEdit: () => void }) {
  const chip = CAMPAIGN_CHIP[campaign.status];
  const types = [...campaign.ticketTypes].sort((a, b) => a.sortOrder - b.sortOrder);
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
        <Button
          variant="glass"
          size="compact"
          label="Edit"
          onClick={onEdit}
          aria-label={`Edit ${campaign.title}`}
          className="shrink-0 px-4"
        />
      </div>

      <ul className="flex flex-col">
        {types.map((t) => (
          <li key={t.id} className="flex items-center gap-2 max-sm:flex-wrap max-sm:justify-between max-sm:gap-y-0.5 py-2 border-b border-[#ffffff14]">
            <span className="flex-1 max-sm:basis-full min-w-0 sm:truncate text-sm leading-5 text-white" title={t.title}>
              {t.title}
            </span>
            <span className="shrink-0 text-xs leading-[19px] text-[#ffffff99] whitespace-nowrap">
              {`${t.quantityPerGame.toLocaleString("en-US")} per game`}
            </span>
            <span className="shrink-0 min-w-14 text-right text-base font-semibold leading-6 text-white whitespace-nowrap">
              {formatMoney(t.price)}
            </span>
          </li>
        ))}
      </ul>

      <p className="text-xs leading-[19px] text-[#ffffff99]">
        {`${plural(campaign.gamesCount, "game")} · ${plural(ticketsSold, "ticket")} sold · ${formatMoney(grossSales)} · ${ticketsScanned.toLocaleString("en-US")} scanned`}
      </p>
    </div>
  );
}

// Figma 10.1 "Ticket campaigns": every ticket campaign, two to a row on wide screens.
export default function CampaignCard({ campaigns, loading, onEdit, onCreate }: CampaignCardProps) {
  return (
    <section className="rounded-[8px] p-4 lg:p-6 flex flex-col gap-6 bg-[#ffffff0f] isolate">
      <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">
        {`Ticket campaigns${campaigns.length ? ` (${campaigns.length})` : ""}`}
      </h3>

      {loading ? (
        <Loader className="mx-auto my-4" />
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon="/icons/nav/tag.svg"
          iconSize={24}
          size="sm"
          title="No campaigns yet"
          description="Create a campaign to start selling tickets for your games."
          action={<Button variant="glass" size="compact" label="Create campaign" onClick={onCreate} className="px-4" />}
        />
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
