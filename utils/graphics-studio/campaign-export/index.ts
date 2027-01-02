// What a campaign export contains and how a project ZIP is opened again. A port of the export and import
// parts of the developer's campaigns.js: the same file names, the same README and preview page, and the same
// checks on an imported campaign.json.

import { art, blobImage, byId, catalog, check, copy, eventNames, fonts, galleryPhotos, looks, manifest, symbols, verification, type CampaignDesign, type CampaignManifest } from "@/utils/graphics-studio/campaigns";
import type { Picture } from "@/utils/graphics-studio/art";
import { read } from "@/utils/graphics-studio/pack";
import { routes } from "@/utils/routes";

const asset = routes.ui.superAdmin.graphicsStudioAsset;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as Record<string, string>)[ch]);

export const makeCanvas = (w = 1440) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = (w * 9) / 16;
  return c;
};
export const png = (c: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(Error("Could not create PNG."))), "image/png"));
export function download(b: Blob, name: string) {
  const u = URL.createObjectURL(b), a = document.createElement("a");
  a.href = u;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
}

// The handoff notes inside every ZIP, as the developer wrote them.
export const readme = `DIME FAN HUB / CAMPAIGN HANDOFF
Open preview.html to test local interactions. The demo issues no rewards and stores no votes.
To resume editing, open the original single-project ZIP in Dime Brand Graphics Studio under Campaigns.

Files
banner.png is the composed 1440 × 810 poster. overlay.png is transparent.
For motion, the background video uses cover, object-position and zoom per campaign.json. Stack overlay.png above it. Mute video and fall back to banner.png. The bundle includes original media, which may contain audio or metadata. Review assets before distribution.
campaign.json is a design and server configuration file. Never serve the raw file to fans. It can include a correct answer and internal references. For trivia, remove correct from the public payload and grade on the server. Exclude original uploads, setup fields and preview.html from public builds.

Web or mobile WebView
Load mobile.css and mobile.js from a trusted application bundle. Copy the included fonts directory, or replace the font declarations. Mount in a container with an explicit height. Pass a sanitized public campaign and supply the host callback.
const view = DimeMobile(container, publicCampaign, {
  state: {started:false, completedSteps:[], submitted:false},
  onBack: closeScreen,
  onAction: async intent => await host.submitCampaignAction(campaignId, intent)
})
intent.type is start, step, finish, or submit. stepIndex and selectedIndex are zero-based. Scores follow choices order. An action button for a check-in, offer, follow, video, or game should launch the corresponding native flow. Return the current authoritative state with optional message, started, completedSteps (array of zero-based integers), and submitted. Set submitted after the server accepts the action. Step clicks can be out of order unless ordered or streak. Campaign media paths are relative to the page. Use an approved, resolved media base or place assets alongside the host page.

Before activation
Assign a unique campaign ID, sponsor, Fan Hubs, dates, timezone, eligibility, budget, real team IDs, location or activity references, and licensed assets. The end string is display text only. Validate deadlines, verification rules, results, account limits, and idempotent rewards in your own backend. Quests with count use distinct periods or consecutive periods. Passports use distinct locations. Stop points are included in total points. Confirm per-step and final amounts before awarding. Treat any client interaction as a request. The demo's local state and illustrative content are for review only.
`;

export const fetchFile = async (path: string) => {
  const r = await fetch(asset(path));
  if (!r.ok) throw Error("Asset unavailable. Reload the studio and try again.");
  return r.blob();
};
// The mobile component and its fonts, shared by every export.
const bundleFiles = ["mobile.js", "mobile.css", "fonts/Oswald_700Bold.ttf", "fonts/Caveat_700Bold.ttf", "fonts/oswald-OFL.txt", "fonts/caveat-OFL.txt"];
export async function componentFiles(): Promise<Record<string, string | Blob>> {
  const o: Record<string, string | Blob> = { "README.txt": readme };
  await Promise.all(bundleFiles.map(async (k) => (o[k] = await fetchFile(k))));
  return o;
}

// preview.html: the campaign in the mobile component, with local test state.
export function previewHTML(data: CampaignManifest, base = "") {
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    esc(data.name) +
    ' | Dime preview</title><link rel="stylesheet" href="' +
    base +
    'mobile.css"><style>body{margin:0;background:#14151a;font:14px Arial;color:white}main.dime-mobile{height:calc(100dvh - 40px);max-width:430px;margin:auto}header{text-align:center;height:40px;line-height:40px}button{color:white;background:none;border:none;cursor:pointer;text-decoration:underline}.dime-mobile button{text-decoration:none}</style><header>Local preview · <button id="restart">Restart</button></header><main></main><script src="' +
    base +
    'mobile.js"></script><script>const m=DimeMobile(document.querySelector("main"),' +
    JSON.stringify(data).replaceAll("<", "\\u003c") +
    ',{demo:true,onBack:()=>m.reset()});document.getElementById("restart").onclick=m.reset</script></html>'
  );
}

// One campaign's files: banner, overlay, campaign.json, its media and logo, and the preview page.
export async function packageDesign(d: CampaignDesign, media: Picture | null | undefined, logo: Picture | null | undefined, multi = false) {
  check(d);
  const data = manifest(d), c = makeCanvas(), files: Record<string, string | Blob> = {};
  art(c, d, media, logo);
  files["banner.png"] = await png(c);
  art(c, d, media, logo, true);
  files["overlay.png"] = await png(c);
  files["campaign.json"] = JSON.stringify(data, null, 2);
  files[data.media.source] = d.upload || (await fetchFile("assets/" + d.asset + ".webp"));
  if (d.logo && data.media.logo) files[data.media.logo] = d.logo;
  files["preview.html"] = previewHTML(data, multi ? "../" : "");
  return files;
}

// The front page of the "Export all 14" kit, and its README.
export const indexHTML = (links: string) =>
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dime templates</title><style>body{font:16px/2 system-ui;background:#f7f8fb;max-width:720px;margin:5vh auto;padding:20px}a{color:#2454d4}</style><h1>Dime Fan Hub templates</h1><ul>' + links + "</ul></html>";
export const indexLink = (id: string, d: CampaignDesign) => '<li><a href="' + id + '/preview.html">' + esc(d.group + " · " + d.name) + "</a></li>";
export const allReadme = "Open index.html to select a preview. Each template has its own folder. Mobile code and fonts are shared at the root. This full gallery archive is for developer handoff. Reopen individual campaign ZIP exports in the editor.\n\n" + readme;

// Checks a photo, video or logo before it is used: its type, size, and that it opens.
export async function validateAsset(k: "media" | "logo", f: Blob) {
  const isVideo = f.type.startsWith("video/");
  if (!["image/png", "image/webp", "image/jpeg"].includes(f.type) && !(k === "media" && ["video/mp4", "video/webm", "video/quicktime"].includes(f.type))) throw Error("Choose a supported photo or video.");
  if (f.size > (isVideo ? 40 : 12) * 1048576) throw Error(isVideo ? "Choose a video under 40 MB." : "Choose an image under 12 MB.");
  if (isVideo) {
    const urls: string[] = [];
    try {
      const v = await readVideo(f, urls);
      if (!isFinite(v.duration) || !v.duration) throw Error("Choose a clip with a known duration.");
    } finally {
      urls.forEach((url) => URL.revokeObjectURL(url));
    }
  } else await blobImage(f);
}
// A muted, looping video element for an uploaded clip. Its object URL is added to `urls` for the caller to free.
export function readVideo(file: Blob, urls: string[]): Promise<HTMLVideoElement> {
  const v = document.createElement("video");
  v.playsInline = true;
  v.muted = true;
  v.loop = true;
  v.preload = "auto";
  const u = URL.createObjectURL(file);
  urls.push(u);
  return new Promise((res, rej) => {
    v.onloadeddata = () => res(v);
    v.onerror = () => rej(Error("This video cannot play here. Try MP4 with H.264 video."));
    v.src = u;
  });
}

// Opens a single-project ZIP: its campaign.json is checked field by field against the template it names.
export async function readProject(f: Blob): Promise<CampaignDesign> {
  const files = await read(f);
  if (!files["campaign.json"] || files["campaign.json"].size > 100000) throw Error("Open a single Mobile project ZIP. The 14 templates from the developer kit are already under Campaigns.");
  const data = JSON.parse(await files["campaign.json"].text()), template = byId(data.id);
  if (!template || data.schema !== "dime.campaign/1" || files["campaign.json"].size > 100000) throw Error("Unsupported project.");
  const d = copy(template) as CampaignDesign & Record<string, unknown>;
  const fail = (): never => {
    throw Error("The campaign configuration is incomplete or invalid.");
  };
  for (const [k, v] of Object.entries(template)) {
    if (["upload", "logo"].includes(k)) continue;
    const val = data[k];
    if (typeof val !== typeof v || (typeof v === "string" && val.length > 1000)) fail();
    if (Array.isArray(v) && !Array.isArray(val)) fail();
    d[k] = val;
  }
  // A template's two backend fields, when the project has them (the developer's projects don't).
  if (typeof data.arcadeGame === "string" && data.arcadeGame.length < 40) d.arcadeGame = data.arcadeGame;
  if (Number.isInteger(data.runDays) && data.runDays >= 1 && data.runDays <= 365) d.runDays = data.runDays;
  if (![d.accent, d.base, d.button, d.ink].every((t) => /^#[0-9a-f]{6}$/i.test(t)) || !Object.hasOwn(galleryPhotos, d.asset) || !Object.hasOwn(fonts, d.font) || !Object.hasOwn(looks, d.look) || !Object.hasOwn(symbols, d.symbol) || template.group !== d.group || d.kind !== template.kind) fail();
  if (d.stops.length > 10 || !d.stops.every((a) => Array.isArray(a) && a.length === 3 && a.every((s) => typeof s === "string") && Object.hasOwn(eventNames, a[1])) || d.choices.length > 6 || !d.choices.every((a) => typeof a === "string")) fail();
  if ((template.choices.length && d.choices.length < 2) || (template.stops.length && d.stops.length < 2) || (d.count as number) > 20 || d.zoom < 100 || d.zoom > 250 || d.scale < 65 || d.scale > 117) fail();
  if (!Object.hasOwn(verification, d.activity) || !Number.isInteger(d.correct) || d.correct < 0 || d.correct >= Math.max(1, d.choices.length)) fail();
  if ((d.group === "Predictions" && d.choices.length !== 2) || !!d.stops.length !== !!template.stops.length || !!d.choices.length !== !!template.choices.length) fail();
  if (!(["points", "stepPoints", "threshold", "zoom", "shade", "position", "vertical", "offset", "tilt", "scale"] as const).every((k) => Number.isInteger(d[k]))) fail();
  if (template.count && (!Number.isInteger(d.count) || (d.count as number) < 2)) fail();
  if (d.points < 0 || d.stepPoints < 0 || d.points > 100000 || d.stepPoints > 100000) fail();
  for (const k of ["logo", "upload"] as const) {
    const path = k === "logo" ? data.media.logo : data.media.source;
    if (!path && k === "logo") continue;
    if (!files[path]) fail();
    if (k === "upload" && path === "background.webp" && data.media.builtIn !== false) continue;
    const file = new File([files[path]], path, { type: files[path].type });
    await validateAsset(k === "upload" ? "media" : "logo", file);
    d[k] = file;
  }
  check(d);
  return d;
}

export { catalog };
