import { LoaderCircle } from "lucide-react";
import { formatInstantDate } from "@/utils/helper";
import Button from "@/components/common/button";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { SMALL_OUTLINE, SMALL_PRIMARY } from "@/components/sponsor/affiliate-program/styles";
import {
  MID_TONE,
  SCHEME_ORDER,
  TEST_PURCHASE_STEPS,
  VERIFICATION_TONE,
} from "@/components/sponsor/affiliate-program/stores/data";
import type { CardTracking, CardVerification } from "@/utils/types/affiliate-program";

interface CardSetupProps {
  verification: CardVerification;
  tracking?: CardTracking;
  readOnly: boolean;
  onEdit: () => void;
}

// A switched-on store's card-linked setup, under its row (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §4): where it is
// (the badge the merchant acts on), its merchant IDs with the card networks' answer, its registration by address
// (secondary), the button to add or edit the IDs, and the test purchase steps while it waits for one.
export default function CardSetup({ verification, tracking, readOnly, onEdit }: CardSetupProps) {
  const { status, mids } = verification;
  const sorted = [...mids].sort((a, b) => SCHEME_ORDER.indexOf(a.scheme) - SCHEME_ORDER.indexOf(b.scheme));
  const label =
    status === "VERIFIED" && verification.verifiedAt
      ? `Verified on ${formatInstantDate(verification.verifiedAt)}`
      : verification.label;

  return (
    <div className="basis-full flex flex-col gap-2.5 border-t border-[#262626] pt-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <StatusBadge
          label={label}
          tone={VERIFICATION_TONE[status] ?? "grey"}
          icon={status === "MIDS_PENDING" ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden /> : undefined}
          className="whitespace-normal"
        />
        {tracking && <span className="text-xs text-[#a8a8a8]">Card tracking: {tracking.label}</span>}
        {!readOnly && (
          <Button
            label={mids.length > 0 ? "Edit merchant IDs" : "Add merchant IDs"}
            onClick={onEdit}
            className={status === "NO_MIDS" ? SMALL_PRIMARY : SMALL_OUTLINE}
          />
        )}
      </div>

      {sorted.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {sorted.map((mid) => (
            <li key={mid.scheme} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="font-semibold">{mid.schemeLabel}</span>
              <span className="text-[#d4d4d4]">
                {mid.mid}
                {mid.schemeLocationId ? ` · ${mid.schemeLocationId}` : ""}
              </span>
              <StatusBadge label={mid.statusLabel} tone={MID_TONE[mid.status] ?? "grey"} />
              {mid.error && (
                <span className={mid.status === "REJECTED" ? "text-[#ff9a9a]" : "text-[#ffc999]"}>
                  {mid.status === "SUBMITTED" ? `Not sent yet, tried again every hour: ${mid.error}` : mid.error}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {status === "AWAITING_TEST_PURCHASE" && (
        <ol className="flex flex-col gap-1 rounded-[10px] border border-[#5a3a12] bg-[#2a1d0c] px-4 py-3 text-sm text-[#ffd9b3] list-decimal list-inside">
          {TEST_PURCHASE_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
    </div>
  );
}
