// The QR code drawn on a Brands design for its link. A port of the wrapper at the end of the developer's qr.js.

import { QRCode } from "@/utils/graphics-studio/qr/qrcode";

export interface BrandQRCode {
  // The link as the browser normalises it.
  url: string;
  // One row per line of the code; a filled module is true.
  modules: (boolean | null)[][];
}

interface QRCodeMaker {
  addData(data: string): void;
  make(): void;
  modules: (boolean | null)[][];
}

const QR = QRCode as new (typeNumber: number, errorCorrectLevel: number) => QRCodeMaker;
const cache = new Map<string, BrandQRCode>();

// The code for an http(s) link of up to 240 characters without a user name or password; null for anything else.
export function BrandQR(url?: string | null): BrandQRCode | null {
  if (!url) return null;
  const cached = cache.get(url);
  if (cached) return cached;
  try {
    const u = new URL(url);
    if (!["https:", "http:"].includes(u.protocol) || u.username || u.password || u.href.length > 240) return null;
    const q = new QR(0, 0);
    q.addData(u.href);
    q.make();
    const value = { url: u.href, modules: q.modules };
    cache.set(url, value);
    if (cache.size > 32) cache.delete(cache.keys().next().value as string);
    return value;
  } catch {
    return null;
  }
}
