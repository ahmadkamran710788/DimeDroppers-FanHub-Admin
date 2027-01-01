// The Fan Hub campaigns' logic: making a design from a template and a brand kit, its completion rules, the
// project file (dime.campaign/1), validation and saved designs. A port of the non-drawing, non-screen parts of
// the developer's campaigns.js; the templates and the banner drawing are in utils/graphics-studio/campaign-art.

import { art, catalog, clamp, eventNames, fonts, galleryPhotos, groups, looks, verification, type CampaignDesign } from "@/utils/graphics-studio/campaign-art";
import type { KitRecord } from "@/utils/graphics-studio/store";
import { routes } from "@/utils/routes";

export { art, catalog, clamp, eventNames, fonts, galleryPhotos, groups, looks, verification };
export type { CampaignDesign };

const asset = routes.ui.superAdmin.graphicsStudioAsset;

// What a brand kit sets on a campaign: the sponsor's name, mark or logo, and four colours.
export interface CampaignKitData {
  brand: string;
  symbol: string;
  logo: Blob | null;
  button: string;
  base: string;
  accent: string;
  ink: string;
}

export interface CampaignKit {
  id: string;
  name: string;
  data: CampaignKitData;
}

// A campaign saved in this browser. `thumb` is a 640×360 WebP data URL; `d` keeps its logo and upload as files.
export interface SavedCampaign {
  id: string;
  updated: number;
  thumb: string;
  d: CampaignDesign;
}

export const copy = <T>(value: T): T => structuredClone(value);
export const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

export const symbols: Record<string, string> = { none: "No mark", flash: "Bolt", car: "Car", apex: "Peak", bars: "Stripes", pulse: "Sound wave", slice: "Slice" };
// Colour presets: accent, overlay, action button.
export const palettes = ["#ffe016 #111316 #ffcb05", "#38dfff #052550 #197cca", "#ff5446 #300809 #d93229", "#b2ff64 #072c20 #1d7549", "#e7a5ff #23084a #8644cc", "#ffac60 #3f1706 #d35012"];
export const sports = [...new Set(catalog.map((d) => d.sport))].sort();

export const byId = (id: string) => catalog.find((c) => c.id === id);
// The template a ?template= link names ("campaign-trivia" or "trivia"), if there is one.
export const match = (id?: string | null) => (id && byId(id.replace(/^campaign-/, ""))?.id) || undefined;
export const label = (d: CampaignDesign) => (d.group === "Quests" ? d.kind + " Quest" : d.group === "Challenges" ? d.kind + " Challenge" : d.kind);

// ------------------------------------------------------------------ photos and fonts

const photoCache = new Map<string, Promise<HTMLImageElement>>();
export function openImg(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(Error("Could not open this image. Try a PNG, JPEG or WebP."));
    im.src = url;
  });
}
// A photo of the campaign library, loaded once.
export function getPhoto(key: string): Promise<HTMLImageElement> {
  let p = photoCache.get(key);
  if (!p) photoCache.set(key, (p = openImg(asset("assets/" + key + ".webp"))));
  return p;
}
export function blobImage(blob: Blob): Promise<HTMLImageElement> {
  const u = URL.createObjectURL(blob);
  return openImg(u).finally(() => URL.revokeObjectURL(u));
}
let fontsReady: Promise<unknown> | null = null;
// The banner's fonts (declared in studio.css), loaded before anything is drawn.
export function readyFonts(): Promise<unknown> {
  return (fontsReady ||= Promise.all(["Oswald", "Bebas", "Barlow", "Mont", "Space", "StudioInter", "Caveat"].map((f) => document.fonts.load("48px " + f))));
}

// Draws a template's banner on a library card.
export async function draw(canvas: HTMLCanvasElement, d: CampaignDesign) {
  const [media, logo] = await Promise.all([getPhoto(d.asset), d.logo ? blobImage(d.logo) : null, readyFonts()]);
  if (canvas.isConnected) art(canvas, d, media, logo);
}

// ------------------------------------------------------------------ brand kits

// A saved brand kit's logo (a data URL) as a file.
export function kitLogo(src: string): Blob | null {
  if (!src) return null;
  const [header, data] = src.split(",");
  return new Blob([Uint8Array.from(atob(data), (ch) => ch.charCodeAt(0))], { type: header.slice(5, -7) });
}
// A brand kit as the campaigns use it. The kit itself is shared with Brands and Partner Offers.
export function toCampaignKit(profile: KitRecord): CampaignKit {
  const { id, brand: b, campaign } = profile;
  return { id, name: b.school, data: { brand: b.school, symbol: campaign?.symbol || "none", logo: kitLogo(b.logo), button: b.primary, base: b.secondary, accent: b.accent, ink: campaign?.ink || "#ffffff" } };
}
export const kitData = (d: CampaignDesign | CampaignKitData): CampaignKitData => ({ brand: d.brand, logo: d.logo, symbol: d.symbol, ink: d.ink, base: d.base, accent: d.accent, button: d.button });

// Replaces the sample sponsor's name in the campaign's copy when the sponsor changes.
export function sponsorText(d: CampaignDesign, previous: string, next: string) {
  if (!previous || !next || next === previous) return;
  for (const k of ["description", "reward", "prompt", "target"] as const) d[k] = d[k].replaceAll(previous, () => next);
  d.stops = d.stops.map(([t, k, r]) => [t.replaceAll(previous, () => next), k, r.replaceAll(previous, () => next)]);
}
// A template as it starts: a copy, with the active brand kit on it.
export function make(id: string, kit?: CampaignKit): CampaignDesign {
  const d = copy(byId(id) as CampaignDesign);
  if (kit) {
    sponsorText(d, d.brand, kit.data.brand);
    Object.assign(d, kit.data);
  }
  return d;
}

// ------------------------------------------------------------------ rules, project file, validation

export function verificationFor(d: CampaignDesign) {
  const type = d.group === "Quests" ? d.id : d.activity;
  return (verification[type] || "") + (d.id === "content" ? " Require " + d.threshold + "% playback." : "") + (d.count ? " " + verification[d.activity] : "");
}

export const fileBase = (d: CampaignDesign) => (d.name || "campaign").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/(^-|-$)/g, "").toLowerCase() || "campaign";
export const ext = (f: Blob) => ({ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" } as Record<string, string>)[f.type];

// campaign.json: the design without its two files, where the media is, and the completion rules.
export function manifest(d: CampaignDesign) {
  const { logo, upload, ...fields } = d, source = upload ? "background." + ext(upload) : "background.webp", isVideo = upload?.type.startsWith("video/");
  return {
    schema: "dime.campaign/1",
    ...fields,
    media: { builtIn: !upload, poster: "banner.png", width: 1440, height: 810, overlay: "overlay.png", source, video: isVideo ? source : null, logo: logo ? "logo." + ext(logo) : null, fit: "cover", zoom: d.zoom / 100, x: d.position / 100, y: d.vertical / 100, muted: true },
    completion: { requirement: verificationFor(d), steps: d.stops.map(([label, activity, reference]) => ({ label, activity, reference, requirement: verification[activity] })), bonusDimes: d.stops.length ? d.points - d.stops.length * d.stepPoints : 0, maximumDimes: d.points },
  };
}
export type CampaignManifest = ReturnType<typeof manifest>;

// What an export needs to be complete; throws the message the studio shows.
export function check(d: CampaignDesign) {
  if (!d.name.trim() || !d.cta.trim() || (!d.headline.trim() && !d.accentLine.trim())) throw Error("Enter a title, a button label and at least one banner line in Text.");
  if (d.choices.length && (!d.prompt.trim() || d.choices.some((x) => !x.trim()) || new Set(d.choices.map((t) => t.toLowerCase().trim())).size !== d.choices.length)) throw Error("In Setup, add a question and distinct choices.");
  if (d.stops.some((a) => !a[0].trim() || !a[2].trim())) throw Error("In Setup, give each stop a title and a reference.");
  if (d.id === "passport" && new Set(d.stops.map((a) => a[2].toLowerCase().trim())).size !== d.stops.length) throw Error("Choose distinct locations in Setup.");
  if (d.stops.length * d.stepPoints > d.points) throw Error("In Setup, reduce Dimes per stop or increase total Dimes.");
  if (["engagement", "content", "offer", "checkin", "milestone", "streak"].includes(d.id) && !d.target.trim()) throw Error("Add the required activity reference in Setup.");
}

// ------------------------------------------------------------------ saved campaigns

// Campaigns keep their own database, as in the original: a design holds its logo and upload as files, so a
// saved campaign never puts a base64 video into the brand data.
let db: IDBDatabase | null = null;
export function openCampaignStore(): Promise<void> {
  return new Promise((res, rej) => {
    const req = indexedDB.open("dime.campaign.studio", 1);
    req.onupgradeneeded = () => {
      for (const k of ["designs", "kits", "prefs"]) req.result.createObjectStore(k, { keyPath: "id" });
    };
    req.onsuccess = () => {
      db = req.result;
      res();
    };
    req.onerror = () => rej(req.error);
  });
}
export function campaignRecord<T = unknown>(method: "getAll" | "put" | "delete", arg?: unknown): Promise<T> {
  return new Promise((res, rej) => {
    if (!db) return rej(Error("Browser storage unavailable. Export a ZIP to keep a copy."));
    const tx = db.transaction("designs", method.startsWith("get") ? "readonly" : "readwrite");
    const store = tx.objectStore("designs");
    const req = method === "getAll" ? store.getAll() : method === "put" ? store.put(arg) : store.delete(arg as IDBValidKey);
    tx.oncomplete = () => res(req.result as T);
    tx.onabort = tx.onerror = () => rej(Error("Storage failed. Free space or export a ZIP."));
  });
}
