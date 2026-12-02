"use client";

import Image from "next/image";
import { RefreshCw, X } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import Modal from "@/components/common/modal";
import LoadProblem from "@/components/sponsor/load-problem";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import DecisionForm from "@/components/sponsor/affiliate-program/receipts/receipt-modal/decision-form";
import ReceiptHistory from "@/components/sponsor/affiliate-program/receipts/receipt-modal/receipt-history";
import CommissionBlock from "@/components/sponsor/affiliate-program/receipts/receipt-modal/commission-block";
import { CLAIM_TONE, dateTimeLabel, percentOf, storeLine } from "@/components/sponsor/affiliate-program/data";
import { DARK_MODAL, LABEL, SMALL_OUTLINE } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantReceiptDetail } from "@/utils/types/affiliate-program";

interface ReceiptModalProps {
  claimId: string;
  onClose: () => void;
  // A decision changed the receipt (the list and the Receipts count load again).
  onChanged: () => void;
}

// One receipt: the fan's photo (a link valid 5 minutes: Reload gets a new one), the amounts and offer terms,
// warnings, the fan's question thread, the decision and the history (FANHUB_MERCHANT_RECEIPTS_FRONTEND.md §2.3).
// The fan is shown by first name and last initial only.
export default function ReceiptModal({ claimId, onClose, onChanged }: ReceiptModalProps) {
  const detail = useAffiliateGet<MerchantReceiptDetail>(routes.api.merchantReceipt(claimId));
  const receipt = detail.view;

  const replace = (next: MerchantReceiptDetail) => {
    detail.setView(() => next);
    onChanged();
  };

  return (
    <Modal isOpen onClose={onClose} className={cn(DARK_MODAL, "max-w-[min(980px,calc(100vw-2rem))] overflow-y-auto")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display font-black uppercase text-[26px] leading-tight">Receipt</h2>
          {receipt && (
            <p className="text-sm text-[#a8a8a8] mt-1">
              From {receipt.fan.displayName} · submitted {dateTimeLabel(receipt.submittedAt)}
            </p>
          )}
        </div>
        <Button
          size="icon"
          icon={<X className="size-5" />}
          aria-label="Close"
          onClick={onClose}
          className="shrink-0 bg-transparent hover:bg-white/10 backdrop-blur-none"
        />
      </div>

      {detail.loading ? (
        <Loader />
      ) : !receipt ? (
        <LoadProblem message={`Couldn't load the receipt: ${detail.error}`} onRetry={detail.reload} />
      ) : (
        <div className="grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="flex flex-col gap-2">
            {receipt.receipt ? (
              <>
                <a href={receipt.receipt.url} target="_blank" rel="noopener noreferrer" title="Open full size">
                  <Image
                    src={receipt.receipt.url}
                    alt={`Receipt photo from ${receipt.fan.displayName}`}
                    width={600}
                    height={800}
                    // A signed S3 link, valid 5 minutes, with no configured image host.
                    unoptimized
                    className="w-full h-auto rounded-[10px] bg-[#f2f0ea] object-contain"
                  />
                </a>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#a8a8a8]">
                  <span>
                    Photo version {receipt.receipt.version} of {receipt.receipt.versionCount} · tap to open full size
                  </span>
                  <Button
                    label="Reload"
                    icon={<RefreshCw className="size-3.5" />}
                    onClick={detail.reload}
                    disabled={detail.refreshing}
                    className={SMALL_OUTLINE}
                  />
                </div>
              </>
            ) : (
              <p className="p-6 text-center text-sm text-[#a8a8a8] border border-dashed border-[#333] rounded-[10px]">
                The photo is no longer kept (past its retention date).
              </p>
            )}
          </div>

          <div className="flex flex-col gap-5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={receipt.statusLabel} tone={CLAIM_TONE[receipt.status]} className="text-sm" />
              {receipt.tab === "TO_REVIEW" && receipt.isOverdue && <StatusBadge label="Overdue" tone="red" />}
              {receipt.tab === "TO_REVIEW" && !receipt.isOverdue && receipt.isDueSoon && (
                <StatusBadge label="Due soon" tone="amber" />
              )}
              {receipt.tab === "TO_REVIEW" && (
                <span className="text-sm text-[#bdbdbd]">Review by {dateTimeLabel(receipt.reviewDueAt)}</span>
              )}
            </div>

            {receipt.riskFlags.length > 0 && (
              <ul className="flex flex-col gap-1 rounded-[10px] border border-[#4a3f7a] bg-[#1a1530] px-3 py-2 text-sm text-[#d9ccff]">
                {receipt.riskFlags.map((flag) => (
                  <li key={flag.code}>• {flag.label}</li>
                ))}
              </ul>
            )}

            {receipt.possibleDuplicateOf && (
              <div className="rounded-[10px] border border-[#5a3a12] bg-[#2a1d0c] px-3 py-2 text-sm text-[#ffd9b3]">
                Looks like another receipt from the same fan: {formatCents(receipt.possibleDuplicateOf.receiptTotalCents)}{" "}
                bought {dateTimeLabel(receipt.possibleDuplicateOf.purchaseAt)}
                {receipt.possibleDuplicateOf.receiptNumber ? ` (#${receipt.possibleDuplicateOf.receiptNumber})` : ""} ·{" "}
                {receipt.possibleDuplicateOf.statusLabel}
              </div>
            )}

            <dl className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {(
                [
                  ["Receipt total", formatCents(receipt.receiptTotalCents)],
                  [
                    "Subtotal before tax and tip",
                    receipt.subtotalCents === null ? "Not entered" : formatCents(receipt.subtotalCents),
                  ],
                  ...(receipt.approvedEligibleCents !== null
                    ? [["Approved amount", formatCents(receipt.approvedEligibleCents)] as [string, string]]
                    : []),
                  ["Receipt number", receipt.receiptNumber ?? "Not entered"],
                  ["Bought", dateTimeLabel(receipt.purchaseAt)],
                  ["Store", storeLine(receipt.store)],
                  ["Offer", receipt.offer.title],
                  ["Organization", receipt.school.name ?? "—"],
                ] as [string, string][]
              ).map(([label, value]) => (
                <div key={label} className="flex flex-col">
                  <dt className={LABEL}>{label}</dt>
                  <dd className="text-[15px] break-words">{value}</dd>
                </div>
              ))}
            </dl>

            {receipt.notes && <p className="text-sm text-[#d4d4d4]">Fan&apos;s note: “{receipt.notes}”</p>}

            {receipt.terms && (
              <p className="text-sm text-[#a8a8a8]">
                Your terms for this receipt (offer version {receipt.terms.offerVersionNo}):{" "}
                {percentOf(receipt.terms.commissionRateBps)} commission on the amount before tax and tip
                {receipt.terms.minimumPurchaseCents !== null
                  ? `, minimum purchase ${formatCents(receipt.terms.minimumPurchaseCents)}`
                  : ""}
                , uploaded within {receipt.terms.receiptWindowDays} days.
              </p>
            )}

            {receipt.decision.infoRequestMessage && receipt.status === "INFO_REQUESTED" && (
              <div className="rounded-[10px] border border-[#2a3f5a] bg-[#101c2c] px-3 py-2 text-sm text-[#cfe1ff]">
                You asked: “{receipt.decision.infoRequestMessage}”
                {receipt.decision.infoDueAt ? ` · the fan has until ${dateTimeLabel(receipt.decision.infoDueAt)}` : ""}
              </div>
            )}

            {receipt.decision.decidedAt && (receipt.decision.reasonLabel || receipt.decision.message) && (
              <p className="text-sm text-[#d4d4d4]">
                Decision: {[receipt.decision.reasonLabel, receipt.decision.message].filter(Boolean).join(" · ")}
              </p>
            )}

            <DecisionForm key={receipt.lockVersion} receipt={receipt} onDecided={replace} onStale={detail.reload} />

            <CommissionBlock
              key={`commission-${receipt.lockVersion}`}
              receipt={receipt}
              onReversed={replace}
              onStale={detail.reload}
            />

            <ReceiptHistory history={receipt.history} />
          </div>
        </div>
      )}
    </Modal>
  );
}
