// Files for the Brands, Sports and Partner Offers editor: opening an editable project, reading a schedule
// from a spreadsheet, and writing downloads. A port of the matching helpers in the developer's app.js
// (safeProject, parseCSV, zipFiles, blobFor, recordType, readURL, isMedia).

import { Artwork } from "@/utils/graphics-studio/art";
import { Brands } from "@/utils/graphics-studio/brands";
import { Catalog } from "@/utils/graphics-studio/catalog";
import { Partner } from "@/utils/graphics-studio/partner";
import type { Design } from "@/utils/graphics-studio/types";

// A copy of a design that the editor can change without touching the one it came from.
export const copyDesign = (d: Design): Design => ({ ...d, brand: { ...d.brand }, sponsor: { ...d.sponsor }, media: { ...d.media }, text: { ...d.text }, rows: d.rows.map((r) => r.slice()) });

export const imageTypes = "image/jpeg,image/png,image/webp,image/avif";
// True for "", or a data URL of an image (or, with `video`, of a video) of a type the studio accepts.
export function isMedia(src: unknown, video = false) {
  return !src || (typeof src === "string" && (video ? /^data:video\/(mp4|webm|quicktime|ogg);base64,/ : /^data:image\/(jpeg|jpg|png|webp|avif);base64,/).test(src));
}
export function readURL(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(Error("Could not open this file."));
    fr.onload = () => resolve(fr.result as string);
    fr.readAsDataURL(file);
  });
}

// An editable project (.dime.json) as a design: every field is checked and cut to length against the
// template it names, so a damaged or hand-made file can't put anything unexpected into the editor.
export function safeProject(input: Design & Record<string, unknown>): Design {
  const ad = input?.kind === "brand", po = Partner.is(input);
  if (ad && (!Number.isInteger(input.sector) || !Brands.profiles[input.sector as number])) throw Error("This business profile could not be opened.");
  if (input.version !== 1 || !Number.isInteger(input.k) || input.k < (ad ? 8 : 0) || input.k > (po ? 17 : ad ? 15 : 7) || !Number.isInteger(input.p) || input.p < 0 || input.p > (po ? 3 : 7) || (po ? input.format !== "phone" : !Object.hasOwn(Catalog.sizes, input.format)))
    throw Error("Select an editable Dime project from this library.");
  const d = po ? Partner.make(input.sector as number, input.k - 16) : ad ? Brands.make(input.sector as number, input.k - 8, input.format) : Catalog.make(input.k, input.p, input.format);
  d.p = input.p;
  for (const key of ["text", "brand", "sponsor", "media"] as const) {
    const target = d[key] as unknown as Record<string, unknown>, source = input[key] as unknown as Record<string, unknown> | undefined;
    for (const field of Object.keys(target)) {
      const a = source?.[field];
      if (typeof a === typeof target[field]) target[field] = typeof a === "string" && !["src", "logo"].includes(field) ? a.slice(0, po ? (field === "url" ? 1024 : field === "terms" ? 454 : 180) : field === "url" ? 240 : 180) : a;
    }
  }
  if (typeof input.title === "string") d.title = input.title.slice(0, 85);
  if (Object.keys(Artwork.faces).includes(input.font)) d.font = input.font;
  if (input.caseStyle === "typed") d.caseStyle = "typed";
  const m = d.media;
  if (!["photo", "graphic"].includes(m.mode) || !["video", "image"].includes(m.type) || ![m.zoom, m.x, m.y, m.tint, m.photo].every(Number.isFinite) || m.photo % 1 || m.photo < 0 || m.photo > (po ? 48 : ad ? Brands.profiles.length - 1 : 7) || m.zoom < 100 || m.zoom > 340 || m.x < 0 || m.x > 100 || m.y < 0 || m.y > 100 || m.tint < 0 || m.tint > 80)
    throw Error("Invalid project media values.");
  d.opponentLogo = typeof input.opponentLogo === "string" ? input.opponentLogo : "";
  if (![d.brand.logo, d.sponsor.logo, d.opponentLogo].every((src) => isMedia(src)) || !isMedia(m.src, m.type === "video") || !(["primary", "secondary", "accent"] as const).every((k) => /^#[\da-fA-F]{6}$/.test(d.brand[k]))) throw Error("Check project colors or media.");
  if (Catalog.schedule(d.k)) {
    if (!Array.isArray(input.rows) || input.rows.some((r) => !Array.isArray(r) || r.length !== 3 || !r.every((v) => typeof v === "string" && v.length <= 180))) throw Error("Expected three values per schedule entry.");
    d.rows = input.rows;
    d.page = Number.isInteger(input.page) ? input.page : 0;
  }
  return d;
}

// Schedule rows from pasted spreadsheet cells or a CSV file: three columns, commas or tabs, quotes allowed,
// an optional heading row.
export function parseCSV(raw: string): string[][] {
  const a: string[][] = [];
  let row: string[] = [], field = "", inside = false;
  raw = raw.replace(/^\uFEFF/, "").trim();
  const sep = raw.includes("\t") ? "\t" : ",";
  for (let i = 0; i <= raw.length; i++) {
    const ch = raw[i] ?? "\n";
    if (ch === '"') {
      if (inside && raw[i + 1] === '"') {
        field += '"';
        i++;
      } else inside = !inside;
    } else if (!inside && (ch === sep || ch === "\n")) {
      row.push(field.trim());
      field = "";
      if (ch === "\n") {
        if (row.some(Boolean)) a.push(row);
        row = [];
      }
    } else if (ch !== "\r") field += ch;
  }
  if (inside) throw Error("Close the quotation marks in the schedule.");
  if (a[0] && /^(date|when|time|day)$/i.test(a[0][0]) && /event|opponent|match|game/i.test(a[0][1])) a.shift();
  if (!a.length) throw Error("Add at least one event.");
  const wrong = a.findIndex((r) => r.length !== 3 || !r[1] || r.some((v) => v.length > 100));
  if (wrong !== -1) throw Error(`Check event ${wrong + 1}. Use three columns and include the event name. Wrap commas in quotes.`);
  return a;
}

// An uncompressed ZIP of the given files. The PNG files inside already have lossless compression.
export function zipFiles(files: { name: string; data: Uint8Array }[]): Blob {
  const parts: BlobPart[] = [], index: BlobPart[] = [];
  let off = 0, total = 0;
  const enc = new TextEncoder(), tab = new Uint32Array(256);
  for (let j = 0; j < 256; j++) {
    let c = j;
    for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tab[j] = c;
  }
  const now = new Date(), day = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(), clock = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >>> 1);
  for (const file of files) {
    const arr = file.data, n = enc.encode(file.name);
    let crc = -1;
    for (let i = 0; i < arr.length; i++) crc = (crc >>> 8) ^ tab[(crc ^ arr[i]) & 255];
    crc = (crc ^ -1) >>> 0;
    const makeHeader = (central: boolean) => {
      const b = new Uint8Array(central ? 46 : 30), v = new DataView(b.buffer);
      const put = (i: number, val: number) => v.setUint16(i, val, true), long = (i: number, val: number) => v.setUint32(i, val, true);
      long(0, central ? 0x02014b50 : 0x04034b50);
      put(4, 20);
      if (central) put(6, 20);
      put(central ? 8 : 6, 2048);
      const z = central ? 12 : 10;
      put(z, clock);
      put(z + 2, day);
      long(z + 4, crc);
      long(z + 8, arr.length);
      long(z + 12, arr.length);
      put(z + 16, n.length);
      if (central) long(42, off);
      return b;
    };
    parts.push(makeHeader(false), n, arr as BlobPart);
    index.push(makeHeader(true), n);
    off += 30 + n.length + arr.length;
    total += 46 + n.length;
  }
  const end = new Uint8Array(22), v = new DataView(end.buffer);
  v.setUint32(0, 0x06054b50, true);
  v.setUint16(8, files.length, true);
  v.setUint16(10, files.length, true);
  v.setUint32(12, total, true);
  v.setUint32(16, off, true);
  return new Blob([...parts, ...index, end], { type: "application/zip" });
}

// A canvas as a PNG or JPEG file (at quality .965).
export const blobFor = (canvas: HTMLCanvasElement, type: string) => new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(Error("This graphic could not be encoded."))), type, 0.965));
// The video format this browser can record a canvas to, or "" if it can't.
export function recordType() {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return "";
  return ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
}
export function downloadFile(blob: Blob, name: string) {
  const a = document.createElement("a"), url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 45000);
}

// A Partner Offer's four preview states, as its state pickers name them.
export const phoneStates: Record<string, string> = { claim: "Claim offer", saved: "Claimed", wallet: "Wallet", expired: "Expired" };
