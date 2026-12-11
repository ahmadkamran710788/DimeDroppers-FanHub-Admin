"use client";

import RemovableChips, { type RemovableChip } from "@/components/common/removable-chips";
import { HINT } from "@/components/sponsor/styles";
import { LABEL } from "@/components/sponsor/affiliate-program/styles";

interface PickedOrgsProps {
  // Every organization on the offer, in the order picked: near a store or by name.
  chips: RemovableChip[];
  // The most organizations an offer can have.
  max: number;
  // Some picked organization isn't in the merchant's organizations yet (it's added on save).
  hasNew: boolean;
  error?: string;
  onRemove: (schoolId: string) => void;
}

// Under the offer form's stores and organizations: every organization picked for the offer, in one place.
export default function PickedOrgs({ chips, max, hasNew, error, onRemove }: PickedOrgsProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className={LABEL}>Picked organizations</p>
        <p className="text-[13px] text-[#a8a8a8]">
          {chips.length} of up to {max}
        </p>
      </div>
      {chips.length === 0 ? (
        <p className={HINT}>None yet. Tick the organizations near a store, or search for any organization.</p>
      ) : (
        <RemovableChips items={chips} onRemove={onRemove} ariaLabel="Organizations on the offer" />
      )}
      {chips.some((c) => c.warn) && (
        <p className="text-[13px] text-[#ffc999]">
          Highlighted ones were removed from your organizations. Keep them to add them back when you save, or remove
          them.
        </p>
      )}
      {hasNew && <p className={HINT}>Organizations not yet in your organizations are added to them when you save.</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
