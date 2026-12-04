"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/utils/cn";
import { formatInstantDate, plural } from "@/utils/helper";
import { backendFetch } from "@/utils/api-call";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { storeLine } from "@/components/sponsor/affiliate-program/data";
import { ACTION_DANGER, ACTION_OUTLINE, ACTION_PRIMARY } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantQrCode } from "@/utils/types/affiliate-program";

interface QrCardProps {
  offerId: string;
  qr: MerchantQrCode;
  // Re-issue and revoke are only for a live or paused offer.
  canManage: boolean;
  onPrint: (qr: MerchantQrCode) => void;
  onReissue: (qr: MerchantQrCode) => void;
  onRevoke: (qr: MerchantQrCode) => void;
  // Beside the version card (see QrCodes): the code may shrink, down to 172px, so the panel ends level with it.
  fill?: boolean;
}

// "downtown-austin-tx" for a file name.
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "store";

// The card's buttons fill its grid cells (three across when the card is wide enough).
const BUTTON = "w-full px-3";

// One store's QR code for the offer, laid out like the design's "QR code for" panel: the code large on a white
// card, its scans and claims, then the image as PNG (1024px) or SVG (for print) from the server, the counter
// sign, the link, and re-issue / revoke (FANHUB_MERCHANT_QR_CLAIMS_FRONTEND.md §3).
export default function QrCard({ offerId, qr, canManage, onPrint, onReissue, onRevoke, fill = false }: QrCardProps) {
  const [downloading, setDownloading] = useState<"png" | "svg" | null>(null);
  const active = qr.status === "ACTIVE";
  const store = qr.location ? storeLine(qr.location) : "Store";

  async function download(format: "png" | "svg") {
    setDownloading(format);
    try {
      const res = await backendFetch(`${routes.api.merchantQrImage(offerId, qr.id)}?format=${format}`, {
        headers: { Accept: format === "svg" ? "image/svg+xml" : "image/png" },
        cache: "no-store",
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        toast.error(json?.message || "Couldn't download the QR code, please try again.");
        return;
      }
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slug(qr.location?.name ?? store)}-offer-qr-v${qr.qrVersion}.${format}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      toast.error("Please check your network and try again.");
    } finally {
      setDownloading(null);
    }
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch {
      toast.error(`Couldn't copy the link: ${link}`);
    }
  }

  const usable = active && qr.link !== null;

  return (
    <div className="@container flex-1 flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold tracking-[1px] uppercase text-[#a8a8a8]">QR code for</p>
          <h3 className="font-display font-black uppercase text-[24px] lg:text-[30px] leading-tight break-words">
            {store}
          </h3>
        </div>
        <StatusBadge label={qr.statusLabel} tone={active ? "green" : "grey"} className="mb-1.5" />
      </div>

      {usable && qr.link ? (
        // The box is a size container and the code is as big as its smaller side. On its own (below the versions
        // while a draft is open) the box has a set height, the card's width up to 348px (a 300px code): left to
        // grow from a min-height there, Chrome sized the code against a 0px height and drew nothing. Beside the
        // version card (fill) it takes whatever height the card has left, as low as 220px, so the panel never
        // outgrows that card.
        <div
          className={cn(
            "[container-type:size] rounded-[18px] bg-white p-6 flex items-center justify-center",
            fill ? "flex-1 min-h-[min(348px,100cqw)] lg:min-h-[220px]" : "h-[min(348px,100cqw)]"
          )}
        >
          <QRCodeSVG
            value={qr.link}
            size={300}
            level="M"
            role="img"
            aria-label={`QR code for ${store}`}
            className="size-[min(100cqw,100cqh)]"
          />
        </div>
      ) : (
        <div
          className={cn(
            "flex-1 min-h-[200px] rounded-[18px] border border-dashed border-[#333] p-6",
            "flex flex-col items-center justify-center gap-1 text-center"
          )}
        >
          <p className="text-[16px] font-semibold text-[#d4d4d4]">
            {active
              ? "QR code not available yet"
              : qr.revokedAt
                ? `Revoked ${formatInstantDate(qr.revokedAt)}`
                : "Revoked"}
          </p>
          <p className="text-sm text-[#8a8a8a]">
            {active
              ? "It shows here once the QR address is set up."
              : qr.revokedReason || "Printed copies no longer work."}
          </p>
        </div>
      )}

      <p className="text-[15px] text-[#bdbdbd]">
        {active ? "Works at this store only. " : ""}
        {plural(qr.scanCount, "scan")} and {plural(qr.claimCount, "receipt")} so far.
      </p>

      {(usable || canManage) && (
        <div className="grid gap-2 @sm:grid-cols-2 @lg:grid-cols-3">
          {usable && (
            <>
              <Button
                label={downloading === "png" ? "Downloading…" : "Download PNG"}
                onClick={() => download("png")}
                disabled={downloading !== null}
                className={cn(ACTION_PRIMARY, BUTTON)}
              />
              <Button
                label={downloading === "svg" ? "Downloading…" : "SVG for print"}
                onClick={() => download("svg")}
                disabled={downloading !== null}
                className={cn(ACTION_OUTLINE, BUTTON)}
              />
              <Button label="Print counter sign" onClick={() => onPrint(qr)} className={cn(ACTION_OUTLINE, BUTTON)} />
              <Button
                label="Copy upload link"
                onClick={() => copy(qr.link ?? "")}
                className={cn(ACTION_OUTLINE, BUTTON)}
              />
            </>
          )}
          {canManage && (
            <Button
              label={active ? "Re-issue" : "Bring back"}
              onClick={() => onReissue(qr)}
              className={cn(ACTION_OUTLINE, BUTTON)}
            />
          )}
          {canManage && active && (
            <Button label="Revoke" onClick={() => onRevoke(qr)} className={cn(ACTION_DANGER, BUTTON)} />
          )}
        </div>
      )}
    </div>
  );
}
