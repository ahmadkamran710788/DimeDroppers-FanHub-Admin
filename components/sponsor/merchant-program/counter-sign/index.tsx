"use client";

import { useEffect, useEffectEvent } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import type { MerchantOrg } from "@/utils/types/merchant-program";

interface CounterSignProps {
  org: MerchantOrg;
  // The merchant's name on the sign.
  merchant: string;
  // The print dialog closed.
  onDone: () => void;
}

// A printable counter sign for one organization's QR code. It's put on <body> only while the print dialog is
// open; a print rule in globals.css then hides the rest of the page, so only the sign prints.
export default function CounterSign({ org, merchant, onDone }: CounterSignProps) {
  const done = useEffectEvent(() => onDone());

  useEffect(() => {
    const finish = () => done();
    window.addEventListener("afterprint", finish);
    // On the next frame, once the sign is on the page.
    const frame = requestAnimationFrame(() => window.print());
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("afterprint", finish);
    };
  }, []);

  return createPortal(
    <div
      data-print-sign
      className="hidden print:flex flex-col items-center justify-center gap-6 min-h-screen p-12 text-center bg-white text-black"
    >
      <p className="text-[40px] font-bold leading-tight">
        Shop at {merchant}.
        <br />
        Support {org.name}.
      </p>
      <QRCodeSVG value={org.uploadUrl} size={360} level="M" marginSize={4} />
      <p className="text-2xl">Scan after checkout, then upload a photo of your receipt.</p>
      <p className="text-xl">
        {org.ratePercent}% of your purchase goes to {org.shortName}.
      </p>
      <p className="font-mono text-base text-[#444]">{org.code}</p>
    </div>,
    document.body
  );
}
