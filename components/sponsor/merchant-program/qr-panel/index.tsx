"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import { CARD, OUTLINE_BUTTON, PRIMARY_BUTTON, SECTION_LABEL } from "@/components/sponsor/styles";
import { useSponsorAccount } from "@/components/sponsor/use-sponsor-account";
import CounterSign from "@/components/sponsor/merchant-program/counter-sign";
import type { MerchantOrg } from "@/utils/types/merchant-program";

interface QrPanelProps {
  org: MerchantOrg;
  onUnlink: () => void;
}

const ACTION = "h-11 px-3 rounded-[10px] text-sm whitespace-nowrap";

// One organization's QR code, which leads its members to the receipt upload: download it, print it as a counter
// sign, copy its link, or unlink the organization.
export default function QrPanel({ org, onUnlink }: QrPanelProps) {
  const account = useSponsorAccount();
  const merchant = account?.brandName || account?.displayName || "our store";
  // A large copy of the code, drawn off-screen for the PNG download.
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [printing, setPrinting] = useState(false);
  const [unlinking, setUnlinking] = useState(false);

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `${org.code}.png`;
    link.click();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(org.uploadUrl);
      toast.success("Upload link copied");
    } catch {
      toast.error(`Couldn't copy the link: ${org.uploadUrl}`);
    }
  }

  return (
    <section
      aria-label="QR code"
      className={cn(CARD, "flex-[1_1_360px] min-w-0 rounded-[14px] p-6 flex flex-col gap-[18px]")}
    >
      <div>
        <div className={SECTION_LABEL}>QR CODE FOR</div>
        <div className="font-display font-extrabold text-[32px] leading-[1.05] uppercase">{org.name}</div>
      </div>

      <div className="bg-white rounded-2xl p-[22px] flex flex-col items-center gap-3 text-[#111]">
        <QRCodeSVG
          value={org.uploadUrl}
          size={200}
          level="M"
          fgColor="#111111"
          role="img"
          aria-label={`QR code for ${org.name}`}
          className="max-w-full h-auto"
        />
        <div className="text-[15px] font-bold text-center">
          Shop at {merchant}. Support {org.shortName}.
        </div>
        <div className="text-[13px] text-[#444] text-center">
          Scan, then upload your receipt · {org.ratePercent}% goes to the team
        </div>
        <div className="font-mono text-xs text-[#444] break-all text-center">{org.code}</div>
      </div>

      <p className="text-sm leading-normal text-[#bdbdbd]">
        Works at all your locations. Families from this organization scan it after checkout, take a photo of the
        receipt, and it lands in Receipts below.
      </p>

      {/* 150px: "Print counter sign" stays on one line; on a phone the three stack. */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
        <Button label="Download QR" onClick={download} fullWidth className={cn(PRIMARY_BUTTON, ACTION)} />
        <Button
          label="Print counter sign"
          onClick={() => setPrinting(true)}
          fullWidth
          className={cn(OUTLINE_BUTTON, ACTION, "font-semibold")}
        />
        <Button
          label="Copy upload link"
          onClick={copyLink}
          fullWidth
          className={cn(OUTLINE_BUTTON, ACTION, "font-semibold")}
        />
      </div>

      <Button
        variant="text"
        label="Unlink this organization"
        onClick={() => setUnlinking(true)}
        className="self-start h-11 min-w-0 text-sm font-semibold text-[#ff9a9a] hover:text-[#ffbcbc]"
      />

      <QRCodeCanvas ref={canvasRef} value={org.uploadUrl} size={1024} level="M" marginSize={4} className="hidden" />
      {printing && <CounterSign org={org} merchant={merchant} onDone={() => setPrinting(false)} />}
      <ConfirmModal
        isOpen={unlinking}
        onClose={() => setUnlinking(false)}
        title="Unlink organization"
        message={`Unlink ${org.name}? Its QR code stops working, and its receipts leave this page.`}
        confirmLabel="Unlink"
        busyLabel="Unlinking…"
        destructive
        onConfirm={async () => {
          onUnlink();
          return true;
        }}
      />
    </section>
  );
}
