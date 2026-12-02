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
import { SMALL_DANGER, SMALL_OUTLINE, SMALL_PRIMARY } from "@/components/sponsor/affiliate-program/styles";
import type { MerchantQrCode } from "@/utils/types/affiliate-program";

interface QrCardProps {
  offerId: string;
  qr: MerchantQrCode;
  // Re-issue and revoke are only for a live or paused offer.
  canManage: boolean;
  onPrint: (qr: MerchantQrCode) => void;
  onReissue: (qr: MerchantQrCode) => void;
  onRevoke: (qr: MerchantQrCode) => void;
}

// "downtown-austin-tx" for a file name.
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "store";

// One store's QR code for the offer: a preview, the image as PNG (1024px) or SVG (for print) from the server,
// the counter sign, the link, its scans and claims, and re-issue / revoke (FANHUB_MERCHANT_QR_CLAIMS_FRONTEND.md §3).
export default function QrCard({ offerId, qr, canManage, onPrint, onReissue, onRevoke }: QrCardProps) {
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

  return (
    <div
      className={cn(
        "flex flex-wrap items-start gap-4 p-4 rounded-[12px] border bg-[#0b0b0b]",
        active ? "border-[#262626]" : "border-[#1f1f1f] opacity-70"
      )}
    >
      {active && qr.link ? (
        <div className="bg-white rounded-[10px] p-2 shrink-0">
          <QRCodeSVG value={qr.link} size={112} level="M" role="img" aria-label={`QR code for ${store}`} />
        </div>
      ) : (
        <div className="size-[128px] shrink-0 rounded-[10px] border border-dashed border-[#333] flex items-center justify-center text-center text-xs text-[#8a8a8a] p-2">
          {active ? "QR codes are not available yet" : "Revoked"}
        </div>
      )}

      <div className="flex-[1_1_240px] min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[16px] font-semibold">{store}</span>
          <StatusBadge label={qr.statusLabel} tone={active ? "green" : "grey"} />
          <span className="text-xs text-[#8a8a8a]">Version {qr.qrVersion}</span>
        </div>
        {qr.link && <p className="font-mono text-xs text-[#a8a8a8] break-all">{qr.link}</p>}
        <p className="text-sm text-[#bdbdbd]">
          {plural(qr.scanCount, "scan")} · {plural(qr.claimCount, "receipt")}
          {qr.revokedAt ? ` · revoked ${formatInstantDate(qr.revokedAt)}` : ""}
        </p>
        {qr.revokedReason && <p className="text-sm text-[#8a8a8a]">{qr.revokedReason}</p>}

        <div className="flex flex-wrap gap-2 mt-1">
          {active && qr.link && (
            <>
              <Button
                label={downloading === "png" ? "Downloading…" : "PNG"}
                onClick={() => download("png")}
                disabled={downloading !== null}
                className={SMALL_PRIMARY}
              />
              <Button
                label={downloading === "svg" ? "Downloading…" : "SVG for print"}
                onClick={() => download("svg")}
                disabled={downloading !== null}
                className={SMALL_OUTLINE}
              />
              <Button label="Print counter sign" onClick={() => onPrint(qr)} className={SMALL_OUTLINE} />
              <Button label="Copy link" onClick={() => copy(qr.link ?? "")} className={SMALL_OUTLINE} />
            </>
          )}
          {canManage && (
            <Button label={active ? "Re-issue" : "Bring back"} onClick={() => onReissue(qr)} className={SMALL_OUTLINE} />
          )}
          {canManage && active && <Button label="Revoke" onClick={() => onRevoke(qr)} className={SMALL_DANGER} />}
        </div>
      </div>
    </div>
  );
}
