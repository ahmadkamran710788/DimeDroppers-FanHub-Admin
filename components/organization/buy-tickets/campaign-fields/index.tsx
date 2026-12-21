"use client";

import Input from "@/components/common/input";
import QuantityStepper from "@/components/common/quantity-stepper";
import { FIELD_LABEL } from "@/components/common/form-page";
import type { TicketTypeRow, TierField } from "@/components/organization/buy-tickets/campaign-tier";

interface CampaignFieldsProps {
  row: TicketTypeRow;
  onChange: (field: TierField, value: string | number) => void;
  // The error for a field, if any.
  errorOf: (field: TierField) => string | undefined;
  // Removes this ticket (the stepper's trash at 1); none when it is the campaign's only ticket.
  onRemove?: () => void;
}

// One ticket of a new campaign (Figma 10.3 "Card · Tickets"): its title beside the tickets per game, then its
// description beside the amount, the side fields 120px wide.
export default function CampaignFields({ row, onChange, errorOf, onRemove }: CampaignFieldsProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <Input
          label="Ticket title"
          required
          name={`title-${row.key}`}
          value={row.title}
          onChange={(e) => onChange("title", e.target.value)}
          placeholder="e.g. General admission"
          error={errorOf("title")}
          labelClassName={FIELD_LABEL}
          className="flex-1 min-w-0"
        />
        <div className="sm:w-[120px] shrink-0 flex flex-col gap-2">
          <span className="text-base font-medium leading-6 text-white">Per game</span>
          <QuantityStepper
            variant="field"
            label="Tickets per game"
            value={row.tickets}
            min={1}
            onChange={(n) => onChange("tickets", n)}
            onRemove={onRemove}
            removeLabel={`Remove ${row.title || "this ticket"}`}
            error={errorOf("tickets")}
          />
        </div>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <Input
          label="Description"
          name={`description-${row.key}`}
          value={row.description}
          onChange={(e) => onChange("description", e.target.value)}
          placeholder="e.g. Open seating · All ages"
          error={errorOf("description")}
          labelClassName={FIELD_LABEL}
          className="flex-1 min-w-0"
        />
        <Input
          label="Amount"
          required
          name={`amount-${row.key}`}
          value={row.amount}
          onChange={(e) => onChange("amount", e.target.value)}
          placeholder="$10.00"
          inputMode="decimal"
          error={errorOf("amount")}
          labelClassName={FIELD_LABEL}
          className="sm:w-[120px] shrink-0"
        />
      </div>
    </div>
  );
}
