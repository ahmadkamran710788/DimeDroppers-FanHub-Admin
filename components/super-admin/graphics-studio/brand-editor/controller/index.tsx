import type { ReactNode } from "react";
import { ConfirmFooter, CsvBody, DemoBody, DownloadBody, KitBody, KitFooter, ManageBody, ProgressBody, RecordingBody, TextBody } from "@/components/super-admin/graphics-studio/brand-editor/dialogs";
import type { GraphicsStudioValue } from "@/context/graphics-studio";
import { Artwork, type ArtAssets, type HitZone } from "@/utils/graphics-studio/art";
import { imageFor, photosFor, videoFor, type SamplePhotos } from "@/utils/graphics-studio/assets";
import { blobFor, copyDesign, downloadFile, imageTypes, isMedia, parseCSV, readURL, recordType, safeProject, zipFiles } from "@/utils/graphics-studio/brand-project";
import { Brands } from "@/utils/graphics-studio/brands";
import { Catalog } from "@/utils/graphics-studio/catalog";
import { brandView, categoryName, isBrand, isPO, packList, prepare, sizes, slug, type StudioTab } from "@/utils/graphics-studio/library";
import { Partner } from "@/utils/graphics-studio/partner";
import { PartnerCopy } from "@/utils/graphics-studio/partner-copy";
import { pickFile } from "@/utils/graphics-studio/pick-file";
import { BrandQR } from "@/utils/graphics-studio/qr";
import { storeIsOpen, storeRequest, uid, type KitRecord, type SavedDesign } from "@/utils/graphics-studio/store";
import type { Design, DesignBrand, DesignSponsor } from "@/utils/graphics-studio/types";

// The Brands, Sports and Partner Offers editor's behaviour, and the Brand kit dialog's: a port of the editor
// half of the developer's app.js and of partner-ui.js, function for function (openEditor, sidebar, preview,
// syncAssets, remember, action, setColor…), so typing, undo, dragging the photo, saving and downloading
// behave as there.
//
// Like the original it works on one design object that it changes in place, with form controls that are not
// tied to React state: a control is read when the user types, the design is updated and the canvas repainted.
// React draws the screen around that; `emit` tells it when something it draws has changed, and `sidebar`
// when the form itself must be made anew. One instance lives for the whole studio, as the original's globals
// do: the library uses it for the Brand kit dialog and saved designs even when no design is open.

export type BrandPane = "Text" | "Media" | "Events" | "Branding" | "Colors" | "Sponsor" | "Offer";
// The kit in the Brand kit dialog: a saved kit being changed, or a new one.
export interface KitDraft {
  id?: string;
  kind: "brand" | "school";
  campaign?: KitRecord["campaign"];
  brand: DesignBrand;
  sponsor: DesignSponsor;
}
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
// What the open design is drawn with: its logos and media, and its sample photos (the Automotive offer's own
// photo, `drive`, too).
type Assets = ArtAssets & { media?: HTMLImageElement | HTMLVideoElement | null; drive?: SamplePhotos["drive"] };

export interface BrandSnapshot {
  tick: number;
  // Changes when the form must be made anew; `stay` keeps its scroll position.
  panel: number;
  stay: boolean;
}

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
const setPath = (o: object, path: string, v: unknown) => {
  const a = path.split("."), l = a.pop() as string;
  (a.reduce<unknown>((b, k) => (b as Record<string, unknown>)[k], o) as Record<string, unknown>)[l] = v;
};
// The offer fields that live on the Offer pane (the rest of an offer's text is on Text).
const mobileFields = ["benefit", "qualifier", "terms", "code", "url", "cta", "walletCta"];
const isClip = (m: unknown): m is HTMLVideoElement => !!m && (m as HTMLElement).tagName === "VIDEO";

export class BrandEditorController {
  // The design open in the editor, or null in the library.
  D: Design | null = null;
  kit: KitDraft | null = null;
  inEditor = false;
  editingId = "";
  currentPane: BrandPane = "Text";
  dirty = false;
  clipPaused = false;
  // A Partner Offer's preview state: claim, saved, wallet or expired.
  phoneState = "claim";
  // What the zoom button reads ("Fit" until the canvas is sized, then "63%").
  percent = "Fit";
  // Counts the designs opened: each one gets a fresh editor screen.
  opened = 0;
  host: GraphicsStudioValue;

  private ux: Design[] = [];
  private rx: Design[] = [];
  private zoom = 1;
  private hits: HitZone[] = [];
  private mediaGeneration = 0;
  private assets: Assets = {};
  private lastInput = "";
  private lastTime = 0;
  private frame = 0;
  private busy = false;
  private stopRecording: (() => void) | null = null;
  private whenMounted: (() => void) | null = null;
  private linked: [string, StudioTab] | null = null;
  private syncing: Promise<void> = Promise.resolve();
  private listeners = new Set<() => void>();
  private snapshot: BrandSnapshot = { tick: 0, panel: 0, stay: false };
  private cleanup: (() => void)[] = [];

  constructor(host: GraphicsStudioValue) {
    this.host = host;
  }

  // ------------------------------------------------------------------ React's view of it
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getSnapshot = () => this.snapshot;
  setHost(host: GraphicsStudioValue) {
    this.host = host;
  }
  private emit(patch: Partial<BrandSnapshot> = {}) {
    this.snapshot = { ...this.snapshot, ...patch, tick: this.snapshot.tick + 1 };
    for (const fn of this.listeners) fn();
  }
  get canUndo() {
    return !!this.ux.length;
  }
  get canRedo() {
    return !!this.rx.length;
  }
  get media() {
    return this.assets.media;
  }
  // What the controls read and write: the kit while its dialog is open, else the design.
  val() {
    return (this.kit || this.D) as KitDraft | Design;
  }
  run = (name: string) => {
    this.action(name).catch((err: Error) => this.host.tell(err.message || "Unable to complete that action.", true));
  };
  private get drive() {
    return this.assets.drive;
  }
  private paint(cv: HTMLCanvasElement, d: Design, objects: Assets, options?: { state?: string; flat?: boolean }) {
    return isPO(d) ? Partner.draw(cv, d, objects, options) : Artwork.draw(cv, d, objects, options);
  }

  // ------------------------------------------------------------------ dialogs (the original's dialog / dismiss)
  private dialog(title: string, body: ReactNode, footer?: ReactNode, variant?: "brand" | "demo", keepScroll = false) {
    this.host.showSheet({ title, body, footer, variant, keepScroll, busy: this.busy, onClose: () => (this.kit = null) });
  }
  dismiss() {
    if (this.busy) return;
    this.host.dismissSheet();
    this.kit = null;
  }

  // ------------------------------------------------------------------ the editor
  pages() {
    const D = this.D;
    return D && Catalog.schedule(D.k) ? Math.max(1, Math.ceil(D.rows.length / Catalog.capacity(D.k))) : 1;
  }
  async openEditor(data: Design, id = "") {
    this.dismiss();
    this.host.libScroll.current = window.scrollY;
    this.inEditor = true;
    this.zoom = 1;
    this.dirty = false;
    this.D = copyDesign(data);
    this.D.page = Math.max(0, Math.min(this.pages() - 1, this.D.page || 0));
    this.editingId = id;
    this.phoneState = "claim";
    this.ux = [];
    this.rx = [];
    this.lastInput = "";
    this.clipPaused = false;
    this.percent = "Fit";
    this.currentPane = isPO(this.D) ? "Offer" : Catalog.schedule(this.D.k) ? "Events" : "Text";
    this.opened++;
    const onPage = new Promise<void>((ok) => (this.whenMounted = ok));
    this.emit({ panel: this.snapshot.panel + 1, stay: false });
    // The screen is made by React after this; wait for it and for the design's first painting.
    await onPage;
    let last;
    do {
      last = this.syncing;
      await last;
    } while (last !== this.syncing);
  }
  // A ?template= link: the address keeps naming the template, and it opens in the editor.
  openLinked(d: Design, id: string, tab: StudioTab) {
    // (Written to the address once the editor is on the page: the library clears it while it is shown.)
    this.linked = [id, tab];
    this.openEditor(d).catch((err: Error) => this.host.tell(err.message, true));
  }
  private route(template: string, tab: StudioTab) {
    try {
      const url = new URL(window.location.href), q = url.searchParams;
      q.delete("template");
      q.delete("category");
      q.set("template", template);
      if (tab === "templates") q.delete("tab");
      else q.set("tab", tab);
      window.history.replaceState(null, "", url.href);
    } catch {}
  }
  // Typing and choosing are heard on the whole page for as long as the studio is open: the Brand kit dialog
  // has the same controls as the editor and can be open over the library.
  listen() {
    const input = (e: Event) => this.onInput(e.target as Field), change = (e: Event) => this.onChange(e.target as Field);
    document.addEventListener("input", input);
    document.addEventListener("change", change);
    return () => {
      document.removeEventListener("input", input);
      document.removeEventListener("change", change);
    };
  }
  // Once the editor's markup is on the page: the rest of the original's openEditor.
  mounted() {
    if (this.linked) this.route(...this.linked);
    this.linked = null;
    window.scrollTo(0, 0);
    this.fitCanvas();
    this.syncing = this.syncAssets();
    this.whenMounted?.();
    this.whenMounted = null;
    const on = <K extends keyof DocumentEventMap>(type: K, fn: (e: DocumentEventMap[K]) => void) => {
      document.addEventListener(type, fn);
      this.cleanup.push(() => document.removeEventListener(type, fn));
    };
    let drag: { x: number; y: number; ox: number; oy: number; hit: string; moving: boolean } | null = null;
    on("pointerdown", (e) => {
      const t = e.target as HTMLElement;
      if (t.id !== "art" || e.button !== 0 || !this.D) return;
      drag = { x: e.clientX, y: e.clientY, ox: this.D.media.x, oy: this.D.media.y, hit: this.hitAt(e), moving: false };
      t.setPointerCapture(e.pointerId);
    });
    on("pointermove", (e) => {
      const cv = e.target as HTMLCanvasElement, D = this.D;
      if (cv.id !== "art" || !D) return;
      if (!drag) {
        const k = this.hitAt(e);
        cv.style.cursor = k === "media" ? "grab" : k ? "pointer" : "default";
        return;
      }
      const x = e.clientX - drag.x, y = e.clientY - drag.y;
      if (D.media.mode !== "photo" || drag.hit !== "media" || (!drag.moving && Math.hypot(x, y) < 4)) return;
      if (!drag.moving) {
        this.remember();
        drag.moving = true;
        cv.style.cursor = "grabbing";
      }
      D.media.x = Math.round(Math.max(0, Math.min(100, drag.ox - (x * 165) / cv.clientWidth)));
      D.media.y = Math.round(Math.max(0, Math.min(100, drag.oy - (y * 165) / cv.clientHeight)));
      for (const a of ["x", "y"] as const) {
        const v = $<HTMLInputElement>(`[data-path="media.${a}"]`);
        if (v) {
          v.value = String(D.media[a]);
          (v.previousElementSibling as HTMLElement).textContent = v.value + "%";
        }
      }
      this.preview();
    });
    on("pointerup", () => {
      if (drag && this.D) {
        if (!drag.moving) this.focusHit(drag.hit);
        drag = null;
      }
    });
    on("pointercancel", () => (drag = null));
    on("dragover", (e) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    });
    on("drop", (e) => {
      if (!e.dataTransfer?.files.length) return;
      e.preventDefault();
      if (!this.D || this.host.sheetIsOpen()) return;
      this.readMedia(e.dataTransfer.files[0]).catch((err: Error) => this.host.tell(err.message, true));
    });
    on("keydown", (e) => {
      const target = e.target as HTMLElement;
      if (target.closest("dialog")) return;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (this.host.sheetIsOpen()) return; // the dialog handles Escape and Tab itself
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        this.saveDesign().catch((err: Error) => this.host.tell(err.message, true));
        return;
      }
      if (typing) return;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        this.revert(!e.shiftKey);
      }
      if (e.key === "Escape") this.back();
    });
    const resize = () => this.fitCanvas();
    window.addEventListener("resize", resize);
    const leaving = (e: BeforeUnloadEvent) => {
      if (this.dirty && this.inEditor) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", leaving);
    this.cleanup.push(() => window.removeEventListener("resize", resize), () => window.removeEventListener("beforeunload", leaving));
  }
  unmounted() {
    for (const fn of this.cleanup.splice(0)) fn();
  }
  // Back to the library (the original's gallery()), at the place it was left when `keep`.
  gallery(keep = false) {
    cancelAnimationFrame(this.frame);
    this.mediaGeneration++;
    if (isClip(this.assets.media)) this.assets.media.pause();
    this.assets = {};
    this.D = null;
    const wasEditing = this.inEditor;
    this.inEditor = false;
    this.dirty = false;
    if (!keep) this.host.libScroll.current = 0;
    this.host.patchLib({});
    this.emit();
    if (!wasEditing && !keep) window.scrollTo(0, 0);
  }

  // Makes the form anew on a pane.
  sidebar(pane: BrandPane = this.currentPane, stay = false) {
    this.currentPane = pane;
    this.emit({ panel: this.snapshot.panel + 1, stay });
  }
  afterPanel(stay: boolean) {
    const p = $("#panel");
    if (p && !stay) p.scrollTop = 0;
  }
  // The bars above and below the canvas, and the undo, redo and Save buttons.
  paintTools() {
    // (As in the original, the zoom button reads "Fit" again until the canvas is next sized.)
    this.percent = "Fit";
    this.emit();
  }
  updateHistory() {
    this.emit();
  }
  // Keeps a copy to undo to. Typing in one field within 900 ms counts as one change; 40 steps are kept.
  remember(input = "") {
    const now = Date.now(), D = this.D as Design;
    if (!input || input !== this.lastInput || now - this.lastTime > 900) {
      this.ux.push(copyDesign(D));
      if (this.ux.length > 40) this.ux.shift();
    }
    this.lastTime = now;
    this.lastInput = input;
    this.rx.length = 0;
    this.dirty = true;
    this.updateHistory();
  }
  private revert(undo: boolean) {
    const from = undo ? this.ux : this.rx, to = undo ? this.rx : this.ux;
    if (!from.length) return;
    this.lastInput = "";
    to.push(copyDesign(this.D as Design));
    this.D = from.pop() as Design;
    const title = $<HTMLInputElement>("#designTitle");
    if (title) title.value = this.D.title;
    this.dirty = true;
    this.sidebar();
    this.paintTools();
    this.fitCanvas();
    this.syncAssets();
  }
  // Sizes the sheet to the window (times the zoom) and says what percent that is.
  fitCanvas() {
    const D = this.D;
    if (!this.inEditor || !D) return;
    const [, w, h] = sizes[D.format], vp = $("#viewport"), el = $("#sheet");
    if (!vp || !el) return;
    const fit = Math.min((vp.clientWidth - 26) / w, (vp.clientHeight - 22) / h);
    const result = Math.max(0.05, fit * this.zoom);
    el.style.width = Math.round(w * result) + "px";
    el.style.height = Math.round(h * result) + "px";
    this.percent = Math.round(result * 100) + "%";
    if (this.zoom === 1) {
      vp.scrollLeft = 0;
      vp.scrollTop = 0;
    }
    this.emit();
  }
  preview() {
    const D = this.D;
    if (!D) return;
    const cv = $<HTMLCanvasElement>("#art");
    if (!cv) return;
    const [, w, h] = sizes[D.format];
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    this.hits = this.paint(cv, D, { ...this.assets }, { state: this.phoneState, flat: D.media.type === "video" && !!D.media.src && D.media.mode === "photo" && !this.clipPaused });
    const demo = $<HTMLCanvasElement>("#mobileArt");
    if (demo) (demo.getContext("2d") as CanvasRenderingContext2D).drawImage(cv, 0, 0, demo.width, demo.height);
  }
  private animation = () => {
    cancelAnimationFrame(this.frame);
    const D = this.D;
    if (!D || !isClip(this.assets.media) || this.clipPaused || D.media.mode !== "photo") return;
    this.preview();
    this.frame = requestAnimationFrame(this.animation);
  };
  // Loads the design's logos and media, then paints. A later call makes an earlier one's result unwanted.
  async syncAssets() {
    const generation = ++this.mediaGeneration, dx = this.D;
    if (!dx) return;
    cancelAnimationFrame(this.frame);
    if (isClip(this.assets.media)) this.assets.media.pause();
    try {
      // (The sample photos may still be downloading when the editor opens: it waits for the ones it draws with.)
      const [photos, logo, sponsor, opp, media] = await Promise.all([photosFor(dx), imageFor(dx.brand.logo), imageFor(dx.sponsor.logo), imageFor(dx.opponentLogo), !dx.media.src ? null : dx.media.type === "video" ? videoFor(dx.media.src) : imageFor(dx.media.src)]);
      if (generation !== this.mediaGeneration || !this.D) return;
      this.assets = { ...photos, logo, sponsor, opp, media };
      this.preview();
      if (isClip(media) && this.D.media.mode === "photo" && !this.clipPaused) {
        await media.play().catch(() => {
          this.clipPaused = true;
        });
        this.animation();
      }
    } catch (err) {
      if (generation === this.mediaGeneration) {
        this.host.tell((err as Error).message, true);
        this.assets = await photosFor(dx).catch(() => ({}));
        if (generation !== this.mediaGeneration || !this.D) return;
        this.preview();
      }
    }
  }
  async saveDesign(go = false, duplicate = false) {
    const D = this.D;
    if (!D) return;
    const cv = document.createElement("canvas"), art = $<HTMLCanvasElement>("#art") as HTMLCanvasElement;
    cv.width = 440;
    cv.height = Math.round((440 * art.height) / art.width);
    (cv.getContext("2d") as CanvasRenderingContext2D).drawImage(art, 0, 0, cv.width, cv.height);
    if (!D.title.trim()) {
      D.title = categoryName(D) + " · " + packList(D)[D.p];
      const title = $<HTMLInputElement>("#designTitle");
      if (title) title.value = D.title;
    }
    const record: SavedDesign = { data: copyDesign(D), thumb: cv.toDataURL("image/jpeg", 0.88), updated: Date.now(), id: !duplicate && this.editingId ? this.editingId : uid() };
    try {
      await storeRequest("designs", "put", record);
    } catch {
      this.host.tell("Could not save in this browser. Download an editable project instead.", true);
      this.dismiss();
      return;
    }
    this.editingId = record.id;
    this.host.setSaved((list) => [record, ...list.filter((e) => e.id !== record.id)]);
    this.dirty = false;
    this.updateHistory();
    this.dismiss();
    this.host.tell("Saved in this browser.");
    if (go) this.gallery(true);
  }
  private back() {
    if (!this.dirty) {
      this.gallery(true);
      return;
    }
    this.dialog("Save your changes?", <TextBody text="Save this graphic before returning to the library, or discard the changes from this session." />, <ConfirmFooter ed={this} plain={["discard", "Discard"]} cancel primary={["saveExit", "Save", "save"]} />);
  }
  private filePick(accept: string, fn: (file: File) => Promise<void>) {
    pickFile(accept, (file) => {
      fn(file).catch((e: Error) => this.host.tell(e.message, true));
    });
  }
  private async readLogo(file: File, path: string) {
    const v = await readURL(file);
    if (!isMedia(v)) throw Error("Use a PNG, JPEG, WebP or AVIF logo.");
    const im = (await imageFor(v)) as HTMLImageElement;
    if (!this.kit && !this.D) return;
    const el = document.createElement("canvas"), fit = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight));
    el.width = Math.max(1, Math.round(fit * im.naturalWidth));
    el.height = Math.max(1, Math.round(fit * im.naturalHeight));
    (el.getContext("2d") as CanvasRenderingContext2D).drawImage(im, 0, 0, el.width, el.height);
    this.changeLogo(path, el.toDataURL("image/png"));
  }
  private changeLogo(path: string, v: string) {
    if (!this.kit) this.remember();
    setPath(this.val(), path, v);
    if (this.kit) this.kitview(true);
    else {
      this.syncAssets();
      this.sidebar(this.currentPane, true);
    }
  }
  private async readMedia(file: File) {
    const video = file.type.startsWith("video/");
    const dx = this.D, src = await readURL(file);
    if (!isMedia(src, video)) throw Error("Use a PNG, JPEG, WebP, AVIF, MP4 or WebM file.");
    if (video) await videoFor(src);
    else await imageFor(src);
    const D = this.D;
    if (!D || dx !== D) return;
    this.remember();
    this.clipPaused = false;
    if (isPO(D)) D.text.alt = "";
    Object.assign(D.media, { mode: "photo", src, type: video ? "video" : "image", zoom: 100, x: 50, y: 50, mono: false, tint: 0 });
    await this.syncAssets();
    this.sidebar("Media");
  }
  private dataName() {
    const D = this.D as Design;
    return slug(D.title) + "-" + D.format;
  }
  rowTitles() {
    return (this.D as Design).k === 2 ? ["Time", "Event or opponent", "Team / place"] : ["Date", "Event or opponent", "Time / place"];
  }
  private goPage(n: number) {
    const D = this.D as Design;
    D.page = Math.max(0, Math.min(n, this.pages() - 1));
    this.paintTools();
    if (this.currentPane === "Events") this.sidebar("Events");
    this.fitCanvas();
    this.preview();
  }
  linkHint() {
    const url = (this.D as Design).text.url.trim();
    return !url ? "Paste a complete link starting with https:// to add a scannable QR code." : BrandQR(url) ? "QR code added. Scan a test export before publishing." : "This link could not be encoded. Enter a valid web address up to 240 characters.";
  }
  private downloadMenu() {
    const D = this.D as Design;
    if (!isPO(D) && isBrand(D) && D.text.url.trim() && !BrandQR(D.text.url.trim())) {
      this.sidebar("Offer");
      this.host.tell("Correct or clear the offer link before downloading.");
      setTimeout(() => $<HTMLInputElement>('#panel [data-path="text.url"]')?.focus());
      return;
    }
    this.dialog("Download design", <DownloadBody ed={this} />);
  }
  private async exportDesign(type: string) {
    const D = this.D as Design;
    if (type === "zip") {
      const files: { name: string; data: Uint8Array }[] = [], cv = document.createElement("canvas");
      cv.width = sizes[D.format][1];
      cv.height = sizes[D.format][2];
      this.busy = true;
      this.dialog("Preparing graphics", <ProgressBody />);
      try {
        for (let i = 0; i < this.pages(); i++) {
          const progress = $("#progress");
          if (progress) progress.textContent = `Rendering page ${i + 1} of ${this.pages()}`;
          Artwork.draw(cv, { ...D, page: i }, this.assets);
          const b = await blobFor(cv, "image/png");
          files.push({ name: this.dataName() + "-" + String(i + 1).padStart(2, "0") + ".png", data: new Uint8Array(await b.arrayBuffer()) });
        }
        downloadFile(zipFiles(files), this.dataName() + ".zip");
      } finally {
        this.busy = false;
        this.dismiss();
      }
    } else {
      const b = await blobFor($<HTMLCanvasElement>("#art") as HTMLCanvasElement, "image/" + type);
      downloadFile(b, this.dataName() + (this.pages() > 1 ? "-p" + (D.page + 1) : "") + (type === "png" ? ".png" : ".jpg"));
      this.dismiss();
    }
  }
  // Records up to 15 silent seconds of the canvas while the clip plays from its start.
  private async record() {
    const v = this.assets.media, cv = $<HTMLCanvasElement>("#art") as HTMLCanvasElement, type = recordType();
    if (!type || !isClip(v)) return;
    const before = this.clipPaused, oldTime = v.currentTime;
    let stream: MediaStream | undefined, time: ReturnType<typeof setInterval> | undefined, timer: ReturnType<typeof setTimeout> | undefined, aborted = false;
    this.busy = true;
    this.dialog("Exporting video", <RecordingBody />, <ConfirmFooter ed={this} primary={null} cancelAction="cancelRecord" cancel />);
    try {
      this.clipPaused = false;
      v.pause();
      v.currentTime = 0;
      if (v.seeking) await new Promise((ok) => v.addEventListener("seeked", ok, { once: true }));
      const duration = Math.min(15, v.duration || 15), parts: Blob[] = [];
      stream = cv.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8000000 });
      const done = new Promise((ok, fail) => {
        rec.ondataavailable = (e) => {
          if (e.data.size) parts.push(e.data);
        };
        rec.onstop = ok;
        rec.onerror = () => fail(Error("Video export failed. Try a shorter clip or another browser."));
      });
      const finish = () => {
        if (rec.state === "recording") rec.stop();
      };
      this.stopRecording = () => {
        aborted = true;
        finish();
      };
      await v.play();
      this.animation();
      rec.start(400);
      const start = performance.now();
      time = setInterval(() => {
        const remaining = Math.ceil(duration - (performance.now() - start) / 1000), el = $("#progress");
        if (el) el.textContent = `${Math.max(0, remaining)} seconds remaining`;
      }, 200);
      timer = setTimeout(finish, duration * 1000);
      await done;
      if (!aborted && parts.length) downloadFile(new Blob(parts, { type: type.split(";")[0] }), this.dataName() + (type.includes("mp4") ? ".mp4" : ".webm"));
    } finally {
      clearInterval(time);
      clearTimeout(timer);
      stream?.getTracks().forEach((tr) => tr.stop());
      this.busy = false;
      this.stopRecording = null;
      this.dismiss();
      this.clipPaused = before;
      if (before) {
        v.pause();
        v.currentTime = oldTime;
        v.addEventListener("seeked", () => this.preview(), { once: true });
      } else {
        v.play().catch(() => {});
        this.animation();
      }
    }
  }

  // ------------------------------------------------------------------ the Brand kit dialog
  showKits(id?: string | null, fromDesign = false) {
    const { profiles, lib } = this.host, D = this.D;
    const data = id ? profiles.find((q) => q.id === id) : undefined, ad = this.inEditor ? isBrand(D) : lib.tab !== "sports";
    const kit: Omit<KitDraft, "kind"> = data
      ? structuredClone(data)
      : fromDesign && D
        ? { brand: { ...D.brand }, sponsor: { ...D.sponsor } }
        : { brand: { school: "", team: "", mark: "", primary: "#2453ED", secondary: "#101827", accent: "#FFFFFF", logo: "" }, sponsor: ad ? { enabled: false, tag: "Proud partner of", name: "", logo: "" } : { ...Catalog.make(0, 0).sponsor } };
    this.kit = { ...kit, kind: ad ? "brand" : "school" };
    this.kitview();
  }
  // Shows the kit dialog anew; `keep` leaves it scrolled where it was (after a logo or a colour combination).
  private kitview(keep = false) {
    const kit = this.kit as KitDraft, ad = isBrand(kit);
    this.dialog(ad ? "Brand kit" : "School branding", <KitBody ed={this} kit={kit} profiles={this.host.profiles} />, <KitFooter ed={this} ad={ad} inEditor={this.inEditor} />, "brand", keep);
  }
  // The two previews in the kit dialog: the kit on two sample templates.
  async drawKit() {
    const kit = this.kit;
    if (!kit) return;
    const q = structuredClone(kit), ad = isBrand(q), D = this.D, lib = this.host.lib;
    if (!q.brand.school) q.brand.school = ad ? "Your business" : "Your school";
    if (!q.brand.team && !ad) q.brand.team = "Your team";
    if (!q.brand.mark && !q.brand.logo) q.brand.mark = q.brand.school[0];
    const r = Brands.profiles.find((x) => x.specialty === lib.sport) || Brands.profiles.find((x) => x.industry === lib.cat);
    const mobile = ad && (isPO(D) || (!this.inEditor && lib.tab === "offers"));
    const sector = this.inEditor && D ? (D.sector as number) : undefined;
    const raws = [0, 1].map((i) => (mobile ? Partner.make(sector ?? r?.i ?? (i ? 13 : 3), i) : ad ? Brands.make(sector ?? r?.i ?? (i ? 0 : 13), i ? 0 : 1) : Catalog.make(i ? 3 : 0, i ? 2 : 0)));
    // Both previews are of one kind, so they use the same sample photos.
    const [logo, sponsor, photos] = await Promise.all([imageFor(q.brand.logo), imageFor(q.sponsor.logo), photosFor(raws[0])]);
    if (!this.kit || !$("#kitpreview1")) return;
    raws.forEach((raw, i) => {
      const el = $<HTMLCanvasElement>("#kitpreview" + (i + 1)) as HTMLCanvasElement;
      el.height = mobile ? 939 : 540;
      this.paint(el, Catalog.withBrand(raw, q), { ...photos, logo, sponsor });
    });
  }
  private async applyKit() {
    const kit = this.kit as KitDraft, ad = isBrand(kit), host = this.host;
    if (!kit.brand.school.trim()) {
      $<HTMLInputElement>('[data-gs-sheet] [data-path="brand.school"]')?.focus();
      host.tell(ad ? "Enter your business name first." : "Enter a school name first.");
      return;
    }
    if (!kit.brand.team.trim() && !ad) kit.brand.team = "Athletics";
    if (!kit.brand.mark.trim() && !kit.brand.logo) kit.brand.mark = kit.brand.school.trim()[0].toUpperCase();
    const record: KitRecord = { id: kit.id || uid(), kind: kit.kind, campaign: kit.campaign, brand: { ...kit.brand }, sponsor: { ...kit.sponsor } };
    await host.saveKitRecord(record);
    this.dismiss();
    if (this.inEditor && this.D) {
      this.remember();
      Catalog.withBrand(this.D, record);
      this.sidebar("Branding");
      this.syncAssets();
    } else this.gallery();
    if (storeIsOpen()) host.tell(ad ? "Brand kit applied." : "School branding applied.");
  }

  // ------------------------------------------------------------------ Partner Offers (partner-ui.js)
  demoControls() {
    const t = (this.D as Design).text, s = this.phoneState;
    return s === "expired" ? "Offer expired" : s === "wallet" ? "Back to offer" : s === "saved" ? t.walletCta : t.cta;
  }
  private showDemo() {
    this.dialog("Mobile preview", <DemoBody ed={this} />, undefined, "demo");
  }
  stateTo(s: string) {
    if (!isPO(this.D)) return;
    this.phoneState = s;
    this.paintTools();
    this.preview();
  }
  private tapOffer() {
    if (this.phoneState === "expired") return;
    this.stateTo(this.phoneState === "claim" ? "saved" : this.phoneState === "saved" ? "wallet" : "claim");
    if (!$("#mobileArt")) this.host.tell(this.phoneState === "saved" ? "Preview only. No real offer was claimed." : this.phoneState === "wallet" ? "Preview Wallet" : "Claim view restored.");
  }
  checkTerms() {
    const list = Partner.terms(this.D as Design), el = $("#termsNote");
    if (!el) return;
    const ok = list.length > 0 && list.length <= 5 && list.every((v) => v.length <= 90);
    el.textContent = ok ? "One item per line, up to five. Include dates, restrictions and any affiliate disclosure." : "Use one to five terms with up to 90 characters each.";
    el.style.color = ok ? "" : "#b33a16";
  }
  private mobileBanner(overlay = false) {
    const cv = document.createElement("canvas");
    cv.width = 1200;
    cv.height = 694;
    Partner.draw(cv, this.D as Design, { ...this.assets, drive: this.drive }, overlay ? { overlay: true } : { hero: true });
    return cv;
  }
  private async offerExport(type: string) {
    const D = this.D as Design, host = this.host, assets = this.assets;
    if (!isPO(D)) return;
    const err = Partner.check(D);
    if (err && type !== "heroOnly") {
      this.dismiss();
      this.sidebar(err[0] as BrandPane);
      host.tell(err[1], true);
      return;
    }
    if (!this.drive || !assets.brandSheets || (D.media.src && !assets.media) || (D.brand.logo && !assets.logo) || (D.sponsor.logo && !assets.sponsor)) {
      host.tell("Wait for your media to load before exporting.");
      return;
    }
    const j = Partner.data(D), enc = new TextEncoder(), file = (v: unknown) => enc.encode(JSON.stringify(v, null, 2));
    if (type === "jsonOnly") {
      downloadFile(new Blob([file(j) as BlobPart], { type: "application/json" }), "offer.json");
      this.dismiss();
      return;
    }
    const cv = this.mobileBanner(), poster = await blobFor(cv, "image/png");
    if (type === "heroOnly") {
      downloadFile(poster, "hero.png");
      this.dismiss();
      return;
    }
    const toBytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
    const files = [{ name: "offer.json", data: file(j) }, { name: "hero.png", data: await toBytes(poster) }, { name: "studio.dime.json", data: file(D) }];
    const hero = j.hero as typeof j.hero & { video?: string };
    if (hero.video) {
      const binary = atob(D.media.src.split(",")[1]);
      files.push({ name: hero.video, data: Uint8Array.from(binary, (ch) => ch.charCodeAt(0)) }, { name: "overlay.png", data: await toBytes(await blobFor(this.mobileBanner(true), "image/png")) });
    }
    const shot = document.createElement("canvas");
    shot.width = 1170;
    shot.height = 2544;
    Partner.draw(shot, D, { ...assets, drive: this.drive }, { state: "claim" });
    files.push({ name: "preview.jpg", data: await toBytes(await blobFor(shot, "image/jpeg")) });
    files.push({
      name: "Read_Me.txt",
      data: enc.encode(`Dime Partner Offers  •  ${j.templateId}
Use offer.json and hero.png together. The image contains the banner, logos and headline. Render the ticket, title, description, terms and button with the native app. The preview is for review only.
For a video, place the transparent overlay above muted video cropped to fill 1200 × 694. Use percentages for crop offsets and zoom, apply grayscale when mono is true, then layer overlay.png. The overlay includes the tint. The video file includes original audio. Use hero.png as the fallback image.
The template ID identifies a reusable creative. Your app needs a distinct campaign ID, validated terms, dates, eligibility, authenticated claim and Wallet services. Treat shared codes as public. Verify the destination before publishing.
Open studio.dime.json in Saved designs → Open project to keep editing. Uploaded files are embedded. Share this ZIP only with authorized recipients.`),
    });
    downloadFile(zipFiles(files), this.dataName() + "-mobile.zip");
    this.dismiss();
    host.tell("Your mobile kit is ready.");
  }
  private async convertDesign() {
    const next = Partner.convert(this.D as Design);
    if (this.dirty) {
      await this.saveDesign();
      if (this.dirty) return;
    }
    await this.openEditor(next);
    this.dirty = true;
    this.updateHistory();
    this.host.tell("Mobile copy created. Review the offer details before export.", true);
  }
  // "Save & create challenge": saves the offer, then opens an offer challenge with its sponsor, colours, copy
  // and the current banner frame as its background.
  private async startOfferChallenge() {
    const original = this.D as Design, host = this.host, err = Partner.check(original);
    if (err) {
      this.sidebar(err[0] as BrandPane);
      host.tell(err[1], true);
      return;
    }
    if (!this.drive || !this.assets.brandSheets || (original.media.src && !this.assets.media)) {
      host.tell("Wait for the offer media to load.");
      return;
    }
    const bg = document.createElement("canvas");
    bg.width = 1440;
    bg.height = 810;
    Partner.draw(bg, original, { ...this.assets, drive: this.drive }, { hero: true, background: true });
    const blob = await blobFor(bg, "image/png");
    if (this.D !== original) return;
    if (!this.editingId || this.dirty) await this.saveDesign();
    if (this.D !== original || !this.editingId || this.dirty) return;
    const t = original.text, b = original.brand;
    host.openOfferChallenge({
      brand: b.school,
      logoUrl: b.logo,
      symbol: "none",
      accent: b.accent,
      button: b.primary,
      base: b.secondary,
      name: t.title.trim().slice(0, 65) || "Fan offer",
      headline: t.line1.slice(0, 27),
      accentLine: [t.line2, t.highlight].filter(Boolean).join(" ").slice(0, 27),
      description: t.body.slice(0, 300),
      target: [t.benefit, b.school].join(" · ").slice(0, 70),
      reward: [t.benefit, t.qualifier].join(" ").trim().slice(0, 120),
      upload: new File([blob], "offer-background.png", { type: "image/png" }),
      position: 50,
      vertical: 50,
    });
    this.gallery();
  }

  // ------------------------------------------------------------------ opening designs from the library
  // The template a card's id names, with the active kit on it (the original's byId).
  designById(id: string): Design | undefined {
    const { getKit, lib } = this.host;
    const po = Partner.all.find((p) => Partner.id(...p) === id);
    if (po) return prepare(Partner.make(...po), getKit);
    const pair = Brands.all.find(([s, k]) => Brands.id(s, k) === id);
    if (pair) return prepare(Brands.make(...pair, lib.format), getKit);
    const sport = Catalog.all[+id];
    if (sport) return prepare(Catalog.make(...sport, lib.format), getKit);
  }
  // "Open project" for an editable .dime.json.
  async openProjectFile(file: File) {
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch {
      throw Error("Choose an editable Dime JSON project or a campaign ZIP.");
    }
    const project = safeProject(data), lib = this.host.lib;
    if (lib.tab !== "saved" && lib.tab !== "favorites") this.host.openTab(isPO(project) ? "offers" : isBrand(project) ? "templates" : "sports");
    await this.openEditor(project);
    this.dirty = true;
    this.updateHistory();
    this.host.tell("Project opened. Save to keep it in this browser.");
  }

  // ------------------------------------------------------------------ every button: the original's action()
  async action(a: string): Promise<void> {
    const [op, arg] = a.split(":"), n = Number(arg), host = this.host;
    if (this.busy && op !== "cancelRecord") return;
    const D = this.D as Design;
    switch (op) {
      case "offerChallenge":
        return this.startOfferChallenge();
      case "mobileDemo":
        return this.showDemo();
      case "mobileReset":
        return this.stateTo("claim");
      case "demoBack":
        if (this.phoneState === "wallet") this.stateTo("saved");
        else this.dismiss();
        return;
      case "demoTap":
        return this.tapOffer();
      case "convert":
        if (this.dirty) this.dialog("Save before copying?", <TextBody text="Save your current graphic, then make a separate mobile version with the same brand and media." />, <ConfirmFooter ed={this} cancel primary={["copyOffer", "Save & create copy", "phone"]} />);
        else await this.convertDesign();
        return;
      case "copyOffer":
        return this.convertDesign();
      case "mobileZip":
      case "heroOnly":
      case "jsonOnly":
        return this.offerExport(op);
      case "open": {
        const d = this.designById(arg);
        if (!d) return;
        if (brandView(host.lib)) this.route(arg, host.lib.tab);
        await this.openEditor(d);
        return;
      }
      case "openSaved": {
        const s = host.saved.find((e) => e.id === arg);
        if (s) await this.openEditor(s.data, arg);
        return;
      }
      case "manage": {
        const q = host.saved.find((e) => e.id === arg) as SavedDesign;
        return this.dialog(q.data.title, <ManageBody ed={this} id={arg} />);
      }
      case "dupe": {
        const d = copyDesign((host.saved.find((e) => e.id === arg) as SavedDesign).data);
        d.title += " copy";
        await this.openEditor(d);
        this.dirty = true;
        await this.saveDesign();
        return;
      }
      case "confirmDelete":
        return this.dialog("Delete this design?", <TextBody text="This removes the saved copy from this browser." />, <ConfirmFooter ed={this} cancel primary={["delete:" + arg, "Delete", "trash"]} danger />);
      case "delete":
        await storeRequest("designs", "delete", arg);
        host.setSaved((list) => list.filter((e) => e.id !== arg));
        this.dismiss();
        host.patchLib({});
        return;
      case "kits":
        return this.showKits(host.lib.tab === "sports" ? host.schoolActive : host.activeKit);
      case "newKit":
        return this.showKits();
      case "fromDesign":
        return this.showKits(null, true);
      case "samples":
        await host.clearActiveKit(isBrand(this.kit) ? "brand" : "school");
        this.dismiss();
        return this.gallery();
      case "applyKit":
        return this.applyKit();
      case "deleteKit":
        return this.dialog("Delete this kit?", <TextBody text="Saved designs keep their own colors and logos." />, <ConfirmFooter ed={this} cancel primary={["confirmKit:" + (this.kit as KitDraft).id, "Delete"]} danger />);
      case "confirmKit":
        await host.deleteKitRecord(arg);
        this.dismiss();
        if (!this.inEditor) this.gallery();
        else this.sidebar();
        return;
      case "logo":
        return this.filePick(imageTypes, (f) => this.readLogo(f, arg));
      case "removeLogo":
        return this.changeLogo(arg, "");
      case "defaultColors":
      case "palette": {
        if (!this.kit) this.remember();
        const v = this.val();
        const q = isPO(v as Design) && op === "defaultColors" ? Partner.make(D.sector as number, D.k - 16).brand : isBrand(v) && op === "defaultColors" ? Brands.make(D.sector as number, D.k - 8).brand : Catalog.make(0, op === "defaultColors" ? D.p : n).brand;
        for (const f of ["primary", "secondary", "accent"] as const) v.brand[f] = q[f];
        if (this.kit) this.kitview(true);
        else {
          this.sidebar(this.currentPane, true);
          this.preview();
        }
        return;
      }
      case "pane":
        return this.sidebar(arg as BrandPane);
      case "status":
        this.remember();
        D.text.title = arg;
        this.sidebar();
        return this.preview();
      case "resetCrop":
        this.remember();
        Object.assign(D.media, { zoom: 100, x: 50, y: 50 });
        this.sidebar("Media", true);
        return this.preview();
      case "mode":
        this.remember();
        D.media.mode = arg;
        this.sidebar("Media", true);
        this.syncAssets();
        return;
      case "uploadMedia":
        return this.filePick(imageTypes + ",video/mp4,video/webm,video/quicktime", (f) => this.readMedia(f));
      case "clearMedia":
      case "sample": {
        this.remember();
        this.clipPaused = false;
        const choice = op === "sample" ? n : D.media.photo;
        Object.assign(D.media, { photo: choice, type: "image", src: "", mode: "photo", x: 50, y: choice === 48 ? 50 : isBrand(D) ? Brands.make(choice, 0).media.y : [7, 32, 0, 1, 6, 7, 21, 0][choice], zoom: 100 });
        if (isPO(D)) D.text.alt = choice === 48 ? PartnerCopy[3].alt : choice === 3 ? "A crossover on a mountain road" : PartnerCopy[choice].alt;
        this.sidebar("Media");
        this.syncAssets();
        return;
      }
      case "pause": {
        const m = this.assets.media;
        if (isClip(m)) {
          this.clipPaused = !this.clipPaused;
          if (this.clipPaused) m.pause();
          else await m.play();
          this.animation();
          this.sidebar(this.currentPane, true);
          this.preview();
        }
        return;
      }
      case "addRow":
        this.remember();
        D.rows.push(["", "", ""]);
        this.goPage(this.pages() - 1);
        setTimeout(() => $<HTMLInputElement>(`[data-path="rows.${D.rows.length - 1}.1"]`)?.focus());
        return;
      case "delrow":
        this.remember();
        D.rows.splice(n, 1);
        return this.goPage(D.page);
      case "up":
        this.remember();
        [D.rows[n - 1], D.rows[n]] = [D.rows[n], D.rows[n - 1]];
        return this.goPage(Math.floor((n - 1) / Catalog.capacity(D.k)));
      case "csv":
        return this.dialog("Import schedule", <CsvBody ed={this} />, <ConfirmFooter ed={this} cancel primary={["useCsv", "Import events"]} />);
      case "csvFile":
        return this.filePick(".csv,.tsv,.txt,text/csv", async (file) => {
          const pasted = $<HTMLTextAreaElement>("#pasted");
          if (pasted) pasted.value = await file.text();
        });
      case "csvTemplate":
        return downloadFile(new Blob([[this.rowTitles(), ...Catalog.make(D.k, D.p).rows].map((r) => r.map((v) => `"${v.replaceAll('"', '""')}"`).join(",")).join("\r\n")], { type: "text/csv" }), "schedule-example.csv");
      case "useCsv": {
        const entries = parseCSV(($<HTMLTextAreaElement>("#pasted") as HTMLTextAreaElement).value), append = ($<HTMLInputElement>("#append") as HTMLInputElement).checked;
        this.remember();
        D.rows = append ? [...D.rows, ...entries] : entries;
        this.dismiss();
        this.goPage(0);
        return host.tell(`${entries.length} events imported.`);
      }
      case "next":
        return this.goPage((D.page + 1) % this.pages());
      case "prev":
        return this.goPage((D.page + this.pages() - 1) % this.pages());
      case "fit":
        this.zoom = 1;
        return this.fitCanvas();
      case "plus":
      case "minus":
        this.zoom = Math.max(0.5, Math.min(3, this.zoom + (op === "plus" ? 0.25 : -0.25)));
        return this.fitCanvas();
      case "save":
        return this.saveDesign();
      case "saveExit":
        return this.saveDesign(true);
      case "discard":
        this.dismiss();
        return this.gallery(true);
      case "back":
        return this.back();
      case "undo":
      case "redo":
        return this.revert(op === "undo");
      case "download":
        return this.downloadMenu();
      case "export":
        return this.exportDesign(arg);
      case "record":
        return this.record();
      case "cancelRecord":
        this.stopRecording?.();
        return;
      case "project":
        downloadFile(new Blob([JSON.stringify(D, null, 2)], { type: "application/json" }), this.dataName() + ".dime.json");
        return this.dismiss();
      case "dismiss":
        return this.dismiss();
    }
  }

  // ------------------------------------------------------------------ typing and choosing
  private setColor(name: "primary" | "secondary" | "accent", value: string) {
    const v = value.toLowerCase();
    if (!/^#[0-9a-f]{6}$/.test(v)) return;
    if (!this.kit) this.remember("brand." + name);
    this.val().brand[name] = v;
    const scope = (this.kit ? $("[data-gs-sheet]") : $("[data-graphics-studio]")) as HTMLElement;
    const box = scope.querySelector<HTMLInputElement>(`[data-hex="${name}"]`), sw = scope.querySelector<HTMLInputElement>(`[type=color][data-path="brand.${name}"]`);
    if (sw) {
      (sw.parentElement as HTMLElement).style.backgroundColor = v;
      sw.value = v;
    }
    if (box && document.activeElement !== box) box.value = v.toUpperCase();
    if (this.kit) this.drawKit();
    else this.preview();
  }
  // The kit dialog's own controls (it can be open over the library, with no design).
  onInput(el: Field) {
    if (!el.isConnected || el.closest("dialog")) return;
    if (!this.kit && !this.D) return;
    if (el.dataset.hex) {
      this.setColor(el.dataset.hex as "primary", "#" + el.value.replace(/^#/, "").trim());
      return;
    }
    const a = el.dataset.path;
    if (!a) return;
    if (el.type === "color") {
      this.setColor(a.split(".")[1] as "primary", el.value);
      return;
    }
    const D = this.D as Design;
    if (!this.kit) this.remember(a);
    if (!this.kit && isPO(D) && this.phoneState !== "claim" && ["text.body", "text.cta"].includes(a)) {
      this.phoneState = "claim";
      this.paintTools();
    }
    const v = el.type === "range" ? +el.value : el.type === "checkbox" ? (el as HTMLInputElement).checked : el.value;
    setPath(this.val(), a, v);
    const hint = $("#qrHint");
    if (a === "text.url" && hint) {
      hint.textContent = this.linkHint();
      hint.style.color = !!(v as string).trim() && !BrandQR((v as string).trim()) ? "#9a301a" : "";
    }
    if (!this.kit && isPO(D) && a === "text.terms") this.checkTerms();
    if (a === "sponsor.enabled") {
      const fields = ((this.kit ? $("[data-gs-sheet]") : $("[data-graphics-studio]")) as HTMLElement).querySelector<HTMLElement>("#spfields");
      if (fields) fields.hidden = !v;
    }
    if (el.type === "range") (el.previousElementSibling as HTMLElement).textContent = v + "%";
    if (this.kit) this.drawKit();
    else this.preview();
  }
  onChange(el: Field) {
    if (!el.isConnected || el.closest("dialog")) return;
    if (!this.kit && !this.D) return;
    const v = el.value, D = this.D as Design, host = this.host;
    if (el.dataset.hex) {
      el.value = this.val().brand[el.dataset.hex as "primary"].toUpperCase();
      return;
    }
    switch (el.id) {
      case "channel": {
        this.remember();
        const selected = Partner.make(D.sector as number, +v - 16);
        if (D.title === Partner.make(D.sector as number, D.k - 16).title) {
          D.title = selected.title;
          const title = $<HTMLInputElement>("#designTitle");
          if (title) title.value = D.title;
        }
        D.k = +v;
        this.stateTo("claim");
        this.sidebar();
        host.tell("Offer type updated. Review the terms and disclosure.");
        break;
      }
      case "phoneState":
      case "demoState":
        this.stateTo(v);
        break;
      case "linkPartner":
        if (v !== "current") {
          const b = host.profiles.find((x) => x.id === v)?.brand;
          if (!b) return;
          if (!this.kit) this.remember();
          const target = this.val(), ad = isBrand(target);
          target.sponsor = { enabled: true, name: b.school + (ad && b.team ? " " + b.team : ""), logo: b.logo, tag: target.sponsor.tag || (ad ? "Proud partner of" : "Presented by") };
          if (this.kit) this.kitview();
          else {
            this.sidebar();
            this.syncAssets();
          }
        }
        break;
      case "kitselect":
        this.showKits(v === "new" ? null : v);
        break;
      case "useKit":
        if (v !== "current") {
          this.remember();
          Catalog.withBrand(D, host.profiles.find((x) => x.id === v));
          this.sidebar();
          this.syncAssets();
        }
        break;
      case "font":
      case "caseStyle":
        this.remember();
        D[el.id] = v;
        this.sidebar(this.currentPane, true);
        this.preview();
        break;
      case "layout":
        this.remember();
        if (!isBrand(D) && D.title === Catalog.categories[D.k] + " · " + Catalog.packs[D.p]) {
          D.title = Catalog.categories[D.k] + " · " + Catalog.packs[+v];
          const title = $<HTMLInputElement>("#designTitle");
          if (title) title.value = D.title;
        }
        D.p = +v;
        this.paintTools();
        this.preview();
        break;
      case "size":
        this.remember();
        D.format = v as Design["format"];
        this.zoom = 1;
        this.paintTools();
        this.fitCanvas();
        this.preview();
        break;
    }
  }
  private hitAt(e: PointerEvent) {
    const rect = ($("#art") as HTMLElement).getBoundingClientRect(), x = (e.clientX - rect.x) / rect.width, y = (e.clientY - rect.y) / rect.height;
    return [...this.hits].reverse().find((b) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)?.key || "";
  }
  // A click on a part of the drawing opens the pane that edits it and puts the cursor in its field.
  private focusHit(key: string) {
    const D = this.D as Design;
    if (!key) return;
    if (isPO(D) && key === "tap") {
      this.tapOffer();
      return;
    }
    if (isPO(D) && key === "back") {
      if (this.phoneState === "wallet") this.stateTo("saved");
      else this.back();
      return;
    }
    if (key === "media") {
      this.sidebar("Media");
      return;
    }
    const pane: BrandPane = isPO(D) && mobileFields.includes(key.split(".")[1]) ? "Offer" : isBrand(D) && ["text.terms", "text.url", "text.cta", "text.code"].includes(key) ? "Offer" : key.startsWith("sponsor") ? "Sponsor" : key.startsWith("brand") ? "Branding" : key.startsWith("rows") ? "Events" : "Text";
    this.sidebar(pane);
    if (key.startsWith("rows.")) key += ".1";
    // The pane is made by React after this call returns; its field is there a moment later.
    setTimeout(() => {
      const field = $<HTMLInputElement>(`#panel [data-path="${key}"]`);
      if (field) {
        field.focus();
        field.select?.();
      } else if (key.endsWith("logo") || key === "opponentLogo") $(`#panel [data-logo="${key}"]`)?.focus();
    });
  }
}
