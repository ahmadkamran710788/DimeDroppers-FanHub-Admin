// Loads what the studio draws with: the sample photo sheets, and a design's own logos, photos and videos.
// A port of imageFor / videoFor in the developer's app.js.

import { Partner } from "@/utils/graphics-studio/partner";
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

// The sample photos come in three groups, each downloaded once and only when something needs it: the
// original waits for all seven files (about 14 MB) before showing anything, which is slow on a first visit.
// The files are the developer's PNGs saved as lossless WebP: smaller, with exactly the same pixels.
export type PhotoGroup = keyof SamplePhotos;
export const PHOTO_GROUPS: PhotoGroup[] = ["sheets", "brandSheets", "drive"];
const FILES: Record<PhotoGroup, string[]> = { sheets: ["varsity", "court"], brandSheets: ["brand0", "brand1", "brand2", "brand3"], drive: ["drive"] };
const groups = new Map<PhotoGroup, Promise<HTMLImageElement[]>>();

// `low`: a download in the background, which the browser lets anything the open screen asks for overtake.
export function loadPhotoGroup(group: PhotoGroup, low = false): Promise<HTMLImageElement[]> {
  let p = groups.get(group);
  if (!p) {
    p = Promise.all(
      FILES[group].map(
        (x) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const im = new Image();
            if (low) im.fetchPriority = "low";
            im.onload = () => resolve(im);
            im.onerror = () => reject(new Error("A sample photo could not be loaded."));
            im.src = asset(`images/${x}.webp`);
          }),
      ),
    );
    groups.set(group, p);
  }
  return p;
}

// A sample photo file's address (the editor's sample buttons show them).
export const samplePhotoUrl = (name: string) => asset(`images/${name}.webp`);

// The groups a design is drawn with: a Partner Offer uses the brand photos and the Automotive offer's own, a
// brand graphic the brand photos, a sports graphic the athletes.
export const photoGroupsFor = (d: { kind?: string; k: number }): PhotoGroup[] => (Partner.is(d) ? ["brandSheets", "drive"] : d.kind === "brand" ? ["brandSheets"] : ["sheets"]);

// The photos a design needs, once they are in. Its drawing then has everything the original's has.
export async function photosFor(d: { kind?: string; k: number }): Promise<Partial<SamplePhotos>> {
  const need = photoGroupsFor(d);
  const loaded = await Promise.all(need.map((g) => loadPhotoGroup(g)));
  return Object.fromEntries(need.map((g, i) => [g, g === "drive" ? loaded[i][0] : loaded[i]]));
}
