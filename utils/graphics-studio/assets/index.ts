// Loads what the studio draws with: the sample photo sheets, and a design's own logos, photos and videos.
// A port of imageFor / videoFor in the developer's app.js.

import { routes } from "@/utils/routes";

const asset = routes.ui.superAdmin.graphicsStudioAsset;
const picCache = new Map<string, Promise<HTMLImageElement>>();

// The image at `src` (a data URL or a path), loaded once and remembered for the 32 most recent.
export function imageFor(src?: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const cached = picCache.get(src);
  if (cached) return cached;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("This image could not be opened. Try PNG, JPEG or WebP."));
    im.src = src;
  });
  picCache.set(src, p);
  if (picCache.size > 32) picCache.delete(picCache.keys().next().value as string);
  return p;
}

// A muted, looping video element for an uploaded clip, ready once its first frame has loaded.
export function videoFor(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const el = document.createElement("video");
    el.muted = true;
    el.loop = true;
    el.playsInline = true;
    el.preload = "auto";
    el.onloadeddata = () => resolve(el);
    el.onerror = () => reject(Error("This browser cannot play that clip. Try MP4 or WebM."));
    el.src = src;
  });
}

export interface SamplePhotos {
  // Sports sample athletes: two sheets of 2×2 photos.
  sheets: HTMLImageElement[];
  // Brand sample photos: four sheets of 4×3.
  brandSheets: HTMLImageElement[];
  // The Automotive game-day offer's own photo.
  drive: HTMLImageElement;
}

// The seven sample photo files, loaded before the library is shown (thumbnails are drawn once, so they
// must be there first).
export async function loadSamplePhotos(): Promise<SamplePhotos> {
  const photos = (await Promise.all(["varsity", "court", "brand0", "brand1", "brand2", "brand3", "drive"].map((x) => imageFor(asset("images/" + x + ".png"))))) as HTMLImageElement[];
  return { sheets: photos.slice(0, 2), brandSheets: photos.slice(2, 6), drive: photos[6] };
}
