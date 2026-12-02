import { formatCents } from "@/components/sponsor/sponsor-api";
import { dateTimeLabel } from "@/components/sponsor/affiliate-program/data";
import { ACTOR_LABELS, HISTORY_LABELS } from "@/components/sponsor/affiliate-program/receipts/data";
import { LABEL } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantReceiptDetail } from "@/utils/types/affiliate-program";

interface ReceiptHistoryProps {
  history: MerchantReceiptDetail["history"];
}

// What happened to the receipt, oldest first: who did what and when, with amounts and reasons.
export default function ReceiptHistory({ history }: ReceiptHistoryProps) {
  if (history.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <p className={LABEL}>History</p>
      <ol className="flex flex-col gap-2 border-l border-[#2a2a2a] pl-4">
        {history.map((event, i) => {
          const amounts =
            event.eligibleCentsAfter !== null
              ? event.eligibleCentsBefore !== null && event.eligibleCentsBefore !== event.eligibleCentsAfter
                ? `${formatCents(event.eligibleCentsBefore)} → ${formatCents(event.eligibleCentsAfter)}`
                : formatCents(event.eligibleCentsAfter)
              : null;
          return (
            <li key={i} className="text-sm">
              <p className="font-semibold">
                {HISTORY_LABELS[event.type] ?? event.type}
                <span className="font-normal text-[#a8a8a8]">
                  {" "}
                  · {ACTOR_LABELS[event.actor]} · {dateTimeLabel(event.createdAt)}
                </span>
              </p>
              {(amounts || event.reasonLabel) && (
                <p className="text-[#d4d4d4]">{[amounts, event.reasonLabel].filter(Boolean).join(" · ")}</p>
              )}
              {event.message && <p className="text-[#bdbdbd]">“{event.message}”</p>}
              {event.type === "FAN_RESPONDED" && event.receiptVersion && (
                <p className="text-[#a8a8a8]">Photo version {event.receiptVersion}</p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
