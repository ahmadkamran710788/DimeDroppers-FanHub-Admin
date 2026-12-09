"use client";

import { cn } from "@/utils/cn";
import { zoneOptions } from "@/utils/time-zone";
import Select from "@/components/common/select";
import Toggle from "@/components/common/toggle";
import { SELECT } from "@/components/sponsor/affiliate-program/styles";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import CardSetup from "@/components/sponsor/affiliate-program/stores/card-setup";
import type { MerchantLocation } from "@/utils/types/affiliate-program";

interface StoreRowProps {
  location: MerchantLocation;
  // Its change is being saved.
  busy: boolean;
  readOnly: boolean;
  onToggle: (isActive: boolean) => void;
  // null: back to the zone of the store's state.
  onTimezone: (timezone: string | null) => void;
  // Opens the merchant ID popup.
  onEditMids: () => void;
}

// "" in the time zone field: the store's state decides.
const STATE_DEFAULT = "";

// One store: its name and address, its time zone (offers show their dates in it) and its on/off switch; once it
// takes part, its card-linked setup under it (merchant IDs, verification). A backend from before 9 Dec 2026 sends
// no verification, and then nothing shows under the row.
export default function StoreRow({ location, busy, readOnly, onToggle, onTimezone, onEditMids }: StoreRowProps) {
  const zone = location.merchant?.timezone ?? STATE_DEFAULT;
  const verification = location.isActive ? location.merchant?.cardVerification : undefined;
  const address = [location.address, [location.city, location.state].filter(Boolean).join(", "), location.zipCode]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-4 px-4 py-3 rounded-[12px] border bg-[#0b0b0b]",
        location.isActive ? "border-[#2f5d31]" : "border-[#262626]"
      )}
    >
      <div className="flex-[1_1_260px] min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[16px] font-semibold">{location.name || "Unnamed store"}</span>
          {location.isMain && <StatusBadge label="Main" tone="violet" />}
        </div>
        <p className="text-sm text-[#a8a8a8] break-words">{address || "No address"}</p>
      </div>

      <Select
        label="Time zone"
        name={`store-zone-${location.id}`}
        value={zone}
        onChange={(e) => onTimezone(e.target.value || null)}
        options={[{ value: STATE_DEFAULT, label: "State default" }, ...zoneOptions(location.merchant?.timezone)]}
        disabled={busy || readOnly}
        variant="dark"
        className="w-[230px]"
        labelClassName="sr-only"
        selectClassName={SELECT}
      />

      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="text-sm text-[#d4d4d4] w-[84px] text-right">
          {location.isActive ? "Taking part" : "Off"}
        </span>
        <Toggle
          ariaLabel={`${location.name || "Store"} takes part in the Affiliate Program`}
          checked={location.isActive}
          onChange={(checked) => !busy && !readOnly && onToggle(checked)}
        />
      </div>

      {verification && (
        <CardSetup
          verification={verification}
          tracking={location.merchant?.cardTracking}
          readOnly={readOnly}
          onEdit={onEditMids}
        />
      )}
    </div>
  );
}
