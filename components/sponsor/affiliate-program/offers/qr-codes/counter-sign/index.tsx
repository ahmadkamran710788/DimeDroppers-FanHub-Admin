"use client";

import { useEffect, useEffectEvent } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { DISCLOSURE } from "@/components/sponsor/affiliate-program/data";

interface CounterSignProps {
  // The QR's link (https://fanhub.dimedroppers.com/m/<token>), printed under the code too (SDS §7.2).
  link: string;
  merchant: string;
  offerTitle: string;
  // What fans get ("10% off").
  benefit: string;
  store: string;
  // The print dialog closed.
  onDone: () => void;
}

// A printable counter sign for one store's offer QR code. It's put on <body> only while the print dialog is open;
// a print rule in globals.css then hides the rest of the page, so only the sign prints.
export default function CounterSign({ link, merchant, offerTitle, benefit, store, onDone }: CounterSignProps) {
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
      <p className="text-2xl font-semibold">{merchant}</p>
      <p className="text-[44px] font-bold leading-tight">{offerTitle}</p>
      {benefit && <p className="text-3xl">{benefit}</p>}
      <QRCodeSVG value={link} size={360} level="M" marginSize={4} />
      <p className="text-2xl">Scan with the Fan Hub app after checkout, then upload your receipt.</p>
      <p className="font-mono text-base text-[#444] break-all">{link}</p>
      <p className="text-base text-[#444]">{store}</p>
      <p className="max-w-[640px] text-sm text-[#555]">{DISCLOSURE}</p>
    </div>,
    document.body
  );
}
