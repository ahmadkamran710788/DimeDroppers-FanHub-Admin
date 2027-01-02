import type { ReactNode } from "react";
import { BrandKitForm, BrandKitsBody, ConfirmBody, ExportMenuBody, ExportUnavailableBody, PreviewBody, ProgressBody, SaveChangesBody } from "@/components/super-admin/graphics-studio/campaign-editor/dialogs";
import type { GraphicsStudioValue, OpenCampaign } from "@/context/graphics-studio";
import { art, blobImage, byId, check, clamp, copy, fileBase, getPhoto, kitData, manifest, palettes, readyFonts, sponsorText, uid, verificationFor, type CampaignDesign, type CampaignKit, type CampaignKitData } from "@/utils/graphics-studio/campaigns";
import { componentFiles, download, makeCanvas, packageDesign, png, readVideo, validateAsset } from "@/utils/graphics-studio/campaign-export";
import type { MobilePlayer } from "@/utils/graphics-studio/mobile-runtime";
import { video as recordVideo, zip } from "@/utils/graphics-studio/pack";
import { pickFile } from "@/utils/graphics-studio/pick-file";
import { getTemplate, liveRule, NO_FILES, openFiles, publishTemplate, saveTemplate, TemplateError, type TemplateFiles } from "@/utils/graphics-studio/templates";
import type { EngagementTemplate } from "@/utils/types/engagement-templates";

// The campaign editor's behaviour: a port of the editor half of the developer's campaigns.js, function for
// function (editor, panel, sync, paintAll, remember, act, setField…), so typing, undo, dragging the banner,
// saving and exporting behave as there. Save and Publish go to the template on the backend instead of the
// browser's storage (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md §2).
//
// Like the original it works on one design object that it changes in place, with form controls that are not
// tied to React state: a control is read when the user types, the design is updated, and the canvases are
// repainted. React draws the screen around that; `emit` tells it when the parts it draws (names, buttons'
// states, which panel) have changed, and `panel` when the form itself must be made anew.

export type Pane = "Text" | "Colors" | "Media" | "Setup";
type Media = HTMLImageElement | HTMLVideoElement;
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export interface EditorSnapshot {
  // Changes whenever something the shell shows may have changed.
  tick: number;
  // Changes when the form must be made anew; `keep` says whether it keeps its scroll position.
  panel: number;
  keep: boolean;
}

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
// The fields a template keeps that the studio's own templates don't have: the arcade game and how many days
// a sponsor's campaign runs (30 unless set).
const withDefaults = (d: CampaignDesign): CampaignDesign => ({ ...d, arcadeGame: d.arcadeGame || "", runDays: d.runDays ?? 30 });
const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
const isVideo = (m?: Media | null): m is HTMLVideoElement => !!m && "videoWidth" in m && !!m.videoWidth;
const PHONE_MEDIA = '<canvas width="864" height="486"></canvas>';

export class CampaignEditorController {
  D: CampaignDesign;
  // The template on the backend as last loaded or saved (none until a new campaign is first saved).
  template?: EngagementTemplate;
  // Its logo's and background's fingerprints, to send only a file that changed.
  files: TemplateFiles;
  dirty: boolean;
  // While Save or Publish is talking to the backend.
  saving = false;
  tab: Pane = "Text";
  undo: CampaignDesign[] = [];
  redo: CampaignDesign[] = [];
  assets: { media?: Media; logo?: HTMLImageElement | null; urls?: string[] } = {};
  // The brand kit being made or changed in the kit dialog.
  kitDraft: CampaignKitData | null = null;
  kitId = "";
  // The studio's shared state and actions; refreshed by the editor on every render.
  host: GraphicsStudioValue;
  kits: CampaignKit[];
  activeKit: string;

  private player: MobilePlayer | null = null;
  private frame = 0;
  private gen = 0;
  private editVersion = 0;
  private last = "";
  private ts = 0;
  private assetJob: Promise<void> = Promise.resolve();
  private open = false;
  private listeners = new Set<() => void>();
  private snapshot: EditorSnapshot = { tick: 0, panel: 0, keep: false };
  private cleanup: (() => void)[] = [];

  constructor(open: OpenCampaign, host: GraphicsStudioValue) {
    this.D = withDefaults(copy(open.design));
    this.template = open.template;
    this.files = open.files || NO_FILES;
    this.dirty = !!open.dirty;
    this.host = host;
    this.kits = host.campaignKits;
    this.activeKit = host.activeKit;
  }

  // ------------------------------------------------------------------ React's view of it
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getSnapshot = () => this.snapshot;
  // The studio's latest state, handed over by the editor after every render.
  setHost(host: GraphicsStudioValue) {
    this.host = host;
  }
  private emit(patch: Partial<EditorSnapshot> = {}) {
    this.snapshot = { ...this.snapshot, ...patch, tick: this.snapshot.tick + 1 };
    for (const fn of this.listeners) fn();
  }
  get media() {
    return this.assets.media;
  }
  get canUndo() {
    return !!this.undo.length;
  }
  get canRedo() {
    return !!this.redo.length;
  }
  get kit() {
    return this.kits.find((k) => k.id === this.activeKit);
  }
  // The header's note: unsaved changes, or where the template stands with sponsors.
  get statusText() {
    if (this.saving) return "Saving…";
    if (this.dirty) return "Unsaved changes";
    const t = this.template;
    if (!t) return "Not saved yet";
    if (t.status === "DRAFT") return "Draft · saved";
    if (t.status === "RETIRED") return "Retired";
    return t.hasUnpublishedChanges ? "Published · changes not published" : "Published";
  }
  // Whether the design can be published as it stands, and what to change if not.
  get live() {
    return liveRule(this.host.templateOptions, this.D);
  }
  get liveText() {
    const live = this.live;
    return live.canPublish ? "Ready to publish: sponsors can brand this template and run it." : live.problem;
  }
  // The Publish button's words, or "" when there is nothing to publish (published, no change since).
  get publishText() {
    const t = this.template;
    if (!t || t.status === "DRAFT") return "Publish";
    if (t.status === "RETIRED") return "Publish again";
    return this.dirty || t.hasUnpublishedChanges ? "Publish changes" : "";
  }
  // Runs an action from a button and shows a problem if it fails.
  run = (name: string) => {
    this.act(name).catch(this.message);
  };
  message = (err: unknown) => this.host.reportError(err);

  // ------------------------------------------------------------------ opening and closing
  // Once the editor is on the page: the original's editor() after it has written its markup.
  mount(start?: "preview" | "export" | "setup") {
    this.open = true;
    window.scrollTo(0, 0);
    this.attachDrag();
    if (start === "setup") this.tab = "Setup";
    this.panel();
    this.sync();
    this.loadAssets().catch(this.message);
    if (start === "preview") this.preview();
    if (start === "export") this.exportMenu();
    if (start === "setup") this.host.notify("Offer saved. Check campaign details and configure the live offer in your app.");

    const on = <K extends keyof DocumentEventMap>(target: Document | Window, type: K, fn: (e: DocumentEventMap[K]) => void) => {
      target.addEventListener(type, fn as EventListener);
      this.cleanup.push(() => target.removeEventListener(type, fn as EventListener));
    };
    on(document, "input", (e) => {
      const t = e.target as Field;
      if (t.id === "scrub") {
        const v = this.assets.media as HTMLVideoElement;
        v.pause();
        v.currentTime = Number(t.value);
        this.emit();
      } else if (t.dataset?.key || t.dataset?.hex) this.setField(t);
    });
    on(document, "change", (e) => this.changed(e.target as Field));
    for (const evt of ["dragover", "dragleave", "drop"] as const)
      on(document, evt, (e) => {
        if (!e.dataTransfer?.types.includes("Files")) return;
        e.preventDefault();
        const target = e.target as HTMLElement, zone = target.closest<HTMLElement>("[data-drop]");
        if (zone) zone.classList.toggle("drag", evt === "dragover");
        if (evt === "drop" && (zone || target.id === "banner")) this.handleFile(zone?.dataset.drop || "media", e.dataTransfer.files[0]).catch(this.message);
      });
    on(window, "keydown", (e) => {
      if (this.host.busy.current || this.host.dialogIsOpen()) return;
      const ctrl = e.ctrlKey || e.metaKey, typing = (e.target as HTMLElement).closest?.("input,textarea,select");
      if (ctrl && e.key.toLowerCase() === "s") {
        e.preventDefault();
        this.run("save");
      }
      if (typing) return;
      if (ctrl && ["z", "y"].includes(e.key.toLowerCase())) {
        e.preventDefault();
        this.revert(e.shiftKey || e.key.toLowerCase() === "y");
      }
      if (e.key === "Escape") this.run("home");
    });
    const leaving = (e: BeforeUnloadEvent) => {
      if (this.dirty || this.host.busy.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", leaving);
    this.cleanup.push(() => window.removeEventListener("beforeunload", leaving));
  }
  unmount() {
    this.open = false;
    this.gen++;
    this.stop();
    for (const fn of this.cleanup.splice(0)) fn();
  }
  // Back to the library.
  private gallery() {
    this.dirty = false;
    this.host.closeCampaign();
  }
  private stop() {
    cancelAnimationFrame(this.frame);
    if (isVideo(this.assets.media)) this.assets.media.pause();
    for (const url of this.assets.urls || []) URL.revokeObjectURL(url);
    this.assets = {};
    this.player = null;
  }

  // ------------------------------------------------------------------ drawing the screen
  // Makes the form anew for the open pane.
  panel(keep = false) {
    this.emit({ panel: this.snapshot.panel + 1, keep });
  }
  // After React has made the form: the original's end of panel().
  afterPanel(keep: boolean) {
    const p = $("[data-gs-panel]");
    if (p && !keep) p.scrollTop = 0;
    this.showLogo(this.D);
    this.bonusText();
  }
  bonusTextValue() {
    return "Completion bonus · " + (this.D.points - this.D.stops.length * this.D.stepPoints) + " Dimes from the total reward.";
  }
  private bonusText() {
    const el = $("#bonus");
    if (el) el.textContent = this.bonusTextValue();
  }
  // The names, button states and rule text: the original's status().
  status() {
    this.emit();
    this.bonusText();
    const rule = $("#rule");
    if (rule) rule.textContent = verificationFor(this.D);
    const live = $("#live");
    if (live) {
      live.dataset.ok = String(this.live.canPublish);
      live.textContent = this.liveText;
    }
  }
  // Status, a fresh phone preview (it starts from its first screen, keeping only its scroll) and a repaint.
  sync() {
    this.status();
    const phone = $("#phone"), mobile = window as unknown as { DimeMobile?: (root: HTMLElement, d: CampaignDesign, o: object) => MobilePlayer };
    if (phone && mobile.DimeMobile) {
      const old = $("#phone .dm-scroll")?.scrollTop || 0;
      this.player = mobile.DimeMobile(phone, this.D, { demo: true, mediaHTML: PHONE_MEDIA, onBack: () => this.player?.reset() });
      const scroll = $("#phone .dm-scroll");
      if (scroll) scroll.scrollTop = old;
    }
    this.paintAll();
  }
  // The banner, its copies in the phone previews, and (unless told not to) the five style thumbnails.
  paintAll(variants = true) {
    if (!this.open || !this.assets.media) return;
    const c = $<HTMLCanvasElement>("#banner");
    if (!c) return;
    art(c, this.D, this.assets.media, this.assets.logo);
    $$<HTMLCanvasElement>(".dm-art canvas").forEach((v) => (v.getContext("2d") as CanvasRenderingContext2D).drawImage(c, 0, 0, v.width, v.height));
    if (variants) $$<HTMLCanvasElement>("[data-look] canvas").forEach((v) => art(v, { ...this.D, look: (v.closest("[data-look]") as HTMLElement).dataset.look as string }, this.assets.media, this.assets.logo));
  }
  private animation = () => {
    cancelAnimationFrame(this.frame);
    const m = this.assets.media;
    if (!this.open || !isVideo(m) || m.paused !== false || this.host.busy.current) return;
    this.paintAll(false);
    this.frame = requestAnimationFrame(this.animation);
  };
  private async showLogo(d: { logo: Blob | null }) {
    const im = $<HTMLImageElement>("#logoview");
    if (im && d.logo) {
      const u = URL.createObjectURL(d.logo);
      im.onload = im.onerror = () => URL.revokeObjectURL(u);
      im.src = u;
    }
  }
  showKitLogo() {
    if (this.kitDraft) this.showLogo(this.kitDraft);
  }
  // The line under the banner: the hint, or the video's play button and scrubber.
  private bar() {
    this.emit();
  }
  private loadAssets() {
    const version = ++this.gen, s = this.D, urls: string[] = [];
    const promise = (async () => {
      try {
        const [media, logo] = await Promise.all([s.upload ? (s.upload.type.startsWith("video/") ? readVideo(s.upload, urls) : blobImage(s.upload)) : getPhoto(s.asset), s.logo ? blobImage(s.logo) : null, readyFonts()]);
        if (!this.open || version !== this.gen) {
          urls.forEach((u) => URL.revokeObjectURL(u));
          return;
        }
        const p = this.player;
        this.stop();
        this.player = p;
        this.assets = { media, logo, urls };
        this.paintAll();
        this.bar();
        if (isVideo(media)) {
          media.ontimeupdate = () => {
            const scrub = $<HTMLInputElement>("#scrub");
            if (scrub) scrub.value = String(media.currentTime);
          };
          media.onseeked = () => {
            if (this.assets.media === media) this.paintAll();
          };
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
            try {
              await media.play();
              this.animation();
              if (this.assets.media === media) this.bar();
            } catch {}
        }
      } catch (e) {
        urls.forEach((u) => URL.revokeObjectURL(u));
        throw e;
      }
    })();
    this.assetJob = promise;
    return promise;
  }

  // ------------------------------------------------------------------ changes and undo
  // Keeps a copy to undo to. Typing in one field within 750 ms counts as one change; 45 steps are kept.
  remember(key = "") {
    if (!key || key !== this.last || Date.now() - this.ts > 750) {
      this.undo.push(copy(this.D));
      if (this.undo.length > 45) this.undo.shift();
    }
    this.last = key;
    this.ts = Date.now();
    this.redo = [];
    this.dirty = true;
    this.editVersion++;
  }
  refresh(reload = false, keep = true) {
    this.panel(keep);
    this.sync();
    if (reload) this.loadAssets().catch(this.message);
  }
  private revert(forward: boolean) {
    const a = forward ? this.redo : this.undo, b = forward ? this.undo : this.redo;
    if (!a.length) return;
    b.push(copy(this.D));
    this.D = a.pop() as CampaignDesign;
    this.last = "";
    this.dirty = true;
    this.editVersion++;
    this.refresh(true);
  }
  // Dragging the banner moves the photo (the first drag zooms in a little, so there is room to move);
  // the wheel zooms, except on phones.
  private attachDrag() {
    const c = $<HTMLCanvasElement>("#banner");
    if (!c) return;
    let drag: [number, number, number, number, boolean] | null = null;
    const update = () => {
      (["zoom", "position", "vertical"] as const).forEach((k) => {
        const item = $<HTMLInputElement>('[data-key="' + k + '"]');
        if (item) {
          item.value = String(this.D[k]);
          const out = item.previousElementSibling?.querySelector("output");
          if (out) out.textContent = this.D[k] + "%";
        }
      });
      this.status();
      this.paintAll();
    };
    c.onpointerdown = (e) => {
      if (e.button || !this.assets.media) return;
      c.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, this.D.position, this.D.vertical, false];
    };
    c.onpointermove = (e) => {
      if (!drag) return;
      const [x, y, a, b] = drag, D = this.D;
      if (!drag[4] && Math.abs(x - e.clientX) + Math.abs(y - e.clientY) < 3) return;
      if (!drag[4]) {
        drag[4] = true;
        this.remember();
        if (D.zoom === 100) D.zoom = 114;
      }
      const m = this.assets.media as Media, ratio = isVideo(m) ? m.videoWidth / m.videoHeight : m.width / m.height, sw = c.clientWidth, sh = c.clientHeight;
      const shift = D.upload ? 0 : ratio < 1.25 ? 0.35 : D.asset === "play1" ? 0.123 : ["sport1", "play3"].includes(D.asset) ? 0.105 : 0;
      const w = sw * (1 - shift), scale = (Math.max(w / ratio, sh) * D.zoom) / 100;
      D.position = clamp(Math.round(a + ((x - e.clientX) * 100) / Math.max(scale * ratio - w, 1)), 0, 100);
      D.vertical = clamp(Math.round(b + ((y - e.clientY) * 100) / Math.max(scale - sh, 1)), 0, 100);
      update();
    };
    c.onlostpointercapture = c.onpointerup = c.onpointercancel = () => (drag = null);
    c.onwheel = (e) => {
      if (innerWidth <= 790) return;
      e.preventDefault();
      this.remember("wheel");
      this.D.zoom = clamp(this.D.zoom + Math.sign(-e.deltaY) * 5, 100, 250);
      update();
    };
  }

  // A control was typed in or moved: the original's setField.
  private setField(input: Field) {
    const inDialog = !!input.closest("dialog");
    const o = (inDialog ? this.kitDraft : this.D) as (CampaignDesign & Record<string, unknown>) | null;
    const k = input.dataset.key || input.dataset.hex;
    if (!o || !k) return;
    let val: string | number | boolean = input.value;
    if (input.dataset.hex) {
      if (!/^#?[A-Fa-f0-9]{6}$/.test(val)) return;
      val = "#" + val.replace("#", "");
      (input.previousElementSibling as HTMLInputElement).value = val;
    } else if (input.type === "color") (input.nextElementSibling as HTMLInputElement).value = val;
    else if (input.type === "checkbox") val = (input as HTMLInputElement).checked;
    else if (input.type === "number" || input.type === "range") {
      const el = input as HTMLInputElement;
      val = clamp(Math.round(Number(val)), +el.min, +el.max);
      if (input.type === "range") {
        const out = input.previousElementSibling?.querySelector("output");
        if (out) out.textContent = val + (input.dataset.unit || "");
      }
    } else if (k === "correct") val = Number(val);
    const editing = !inDialog;
    if (editing) this.remember(k);
    const keys = k.split("."), end = keys.pop() as string;
    (keys.reduce<unknown>((a, b) => (a as Record<string, unknown>)[b], o) as Record<string, unknown>)[end] = val;
    if (!editing) return;
    const D = this.D;
    if (k === "activity") {
      if (D.id === "offer") D.cta = val === "claim" ? "Claim offer" : "Redeem offer";
      if (D.id === "engagement") D.cta = ({ follow: "Follow team", predict: "Make a prediction", vote: "Vote now", arcade: "Play a round" } as Record<string, string>)[val as string];
    }
    if (["zoom", "vertical", "position", "font", "scale", "offset", "tilt", "symbol", "shade", "ink", "base", "headline", "accentLine"].includes(k)) {
      this.status();
      this.paintAll();
    } else this.sync();
  }
  // A control was left or a dropdown chosen: the original's "change" handler.
  private changed(t: Field) {
    const D = this.D, key = t.dataset?.key;
    if (t.dataset?.hex) t.value = (t.previousElementSibling as HTMLInputElement).value;
    if (t.type === "number" && key) t.value = String(key.split(".").reduce<unknown>((a, b) => (a as Record<string, unknown>)?.[b], D));
    if (key === "activity" || (key && /^stops\.\d+\.1$/.test(key))) this.panel(true);
    if (t.dataset?.reference && t.value) {
      this.remember();
      const keys = t.dataset.reference.split("."), end = keys.pop() as string;
      (keys.reduce<unknown>((a, b) => (a as Record<string, unknown>)[b], D) as Record<string, unknown>)[end] = t.value;
      this.refresh();
    }
    const input = t as HTMLInputElement;
    if (key === "brand" && !t.closest("dialog") && input.defaultValue !== t.value) {
      sponsorText(D, input.defaultValue, t.value);
      input.defaultValue = t.value;
      const desc = $<HTMLTextAreaElement>("[data-key=description]");
      if (desc) desc.value = D.description;
      this.sync();
    }
  }

  // ------------------------------------------------------------------ dialogs
  private dialog(title: string, body: ReactNode, options: { onClose?: () => void; phone?: boolean; hideClose?: boolean } = {}) {
    this.host.showDialog({ title, body, ...options });
  }
  private close() {
    this.host.closeDialog();
  }
  private warn(title: string, body: string, action: string, button: string) {
    this.dialog(title, <ConfirmBody ed={this} text={body} action={action} button={button} />);
  }
  private warnPrimary(title: string, body: string, action: string, button: string) {
    this.dialog(title, <ConfirmBody ed={this} text={body} action={action} button={button} tone="primary" />);
  }
  private kitsDialog() {
    this.dialog("Brand kits", <BrandKitsBody ed={this} />);
  }
  private kitForm(id: string | null = null, repaint = false) {
    if (!repaint) {
      this.kitId = id || "";
      this.kitDraft = id ? copy((this.kits.find((k) => k.id === id) as CampaignKit).data) : kitData(this.D);
    }
    this.dialog(this.kitId ? "Edit brand kit" : "New brand kit", <BrandKitForm ed={this} draft={this.kitDraft as CampaignKitData} />);
  }
  private async applyKit(id: string) {
    this.close();
    this.activeKit = id;
    await this.host.selectKit(id);
    this.remember();
    const D = this.D, data = id ? copy((this.kit as CampaignKit).data) : kitData(byId(D.id) as CampaignDesign);
    sponsorText(D, D.brand, data.brand);
    Object.assign(D, data);
    this.refresh(true);
  }
  private async persistKit() {
    const draft = this.kitDraft as CampaignKitData;
    if (!draft.brand.trim()) throw Error("Name the brand kit first.");
    const k: CampaignKit = { id: this.kitId || uid(), name: draft.brand, data: copy(draft) };
    await this.host.storeKit(k);
    this.kits = [k, ...this.kits.filter((r) => r.id !== k.id)];
    await this.applyKit(k.id);
    this.host.notify("Brand kit applied");
  }
  private nextFile(k: string) {
    const accept = k === "logo" ? "image/png,image/jpeg,image/webp" : "image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime";
    pickFile(accept, (f) => this.handleFile(k, f).catch(this.message));
  }
  private async handleFile(k: string, f: File) {
    await validateAsset(k === "logo" ? "logo" : "media", f);
    if (this.host.dialogIsOpen() && this.kitDraft && k === "logo") {
      this.kitDraft.logo = f;
      this.kitForm(null, true);
      return;
    }
    if (!this.open) return;
    this.remember();
    if (k === "logo") this.D.logo = f;
    else Object.assign(this.D, { upload: f, zoom: 100, position: 50, vertical: 50 });
    this.refresh(true);
  }
  private preview() {
    this.dialog("Mobile preview", <PreviewBody ed={this} />, { phone: true });
  }
  // The full-size phone in the preview dialog, once its box is on the page.
  startPreview(box: HTMLElement) {
    const mobile = window as unknown as { DimeMobile: (root: HTMLElement, d: CampaignDesign, o: object) => MobilePlayer };
    const p = mobile.DimeMobile(box, this.D, { demo: true, mediaHTML: PHONE_MEDIA, onBack: () => this.close() });
    this.paintAll(false);
    return p;
  }
  // A still picture of the video background (its frame on screen), which the backend keeps beside the video.
  private poster = () =>
    new Promise<Blob>((resolve, reject) => {
      const v = this.assets.media;
      if (!isVideo(v)) return reject(Error("The video is still loading. Try saving again."));
      const c = document.createElement("canvas");
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      (c.getContext("2d") as CanvasRenderingContext2D).drawImage(v, 0, 0);
      c.toBlob((b) => (b ? resolve(b) : reject(Error("The video's picture could not be made. Try saving again."))), "image/jpeg", 0.86);
    });
  // Saves the template on the backend: the design, then a logo or background that changed. A new campaign
  // (from "Open project" or a Partner Offer) becomes a draft. Answers false when it was not saved.
  private async saveDesign(leave = false): Promise<boolean> {
    const D = this.D;
    if (!D.name.trim()) throw Error("Enter a campaign title on the Text tab.");
    if (this.saving) return false;
    await this.assetJob;
    const v = this.editVersion, t = this.template;
    this.saving = true;
    this.emit();
    try {
      const saved = await saveTemplate({ id: t?.id, updatedAt: t?.updatedAt, design: copy(D), files: this.files, poster: this.poster });
      this.template = saved.template;
      this.files = saved.files;
      this.host.putTemplate(saved.template);
      if (v === this.editVersion) this.dirty = false;
    } catch (e) {
      // Someone else saved this template since it opened: theirs can be loaded (this editor's changes are lost).
      if (e instanceof TemplateError && e.status === 409) {
        this.dialog("Template changed elsewhere", <ConfirmBody ed={this} text={e.message + ". Load the latest version to keep working on it; your changes here will be lost."} action="reload" button="Load latest" tone="primary" cancel="Keep editing" />);
        return false;
      }
      throw e;
    } finally {
      this.saving = false;
      this.status();
    }
    if (leave && !this.dirty) {
      this.close();
      this.gallery();
    }
    const now = this.template as EngagementTemplate;
    this.host.notify(now.status === "PUBLISHED" && now.hasUnpublishedChanges ? "Saved · publish the changes for sponsors to see them" : "Saved · " + now.name);
    return true;
  }
  // "Load latest" after a conflict: the template as the backend has it now, in place of this editor's copy.
  private async reload() {
    const id = this.template?.id;
    if (!id) return;
    this.dialog("Loading template", <ProgressBody />, { hideClose: true });
    const latest = await getTemplate(id);
    const { design, files } = await openFiles(latest);
    this.close();
    this.template = latest;
    this.files = files;
    this.host.putTemplate(latest);
    this.D = withDefaults(design);
    this.undo = [];
    this.redo = [];
    this.dirty = false;
    this.refresh(true, false);
    this.host.notify("Loaded the latest version");
  }
  // Publish: checks what can go live, saves any changes, then asks before sponsors get it.
  private publishAsk() {
    const rule = liveRule(this.host.templateOptions, this.D);
    if (!rule.canPublish) throw Error(rule.problem);
    const text = this.template?.status === "PUBLISHED" ? "Sponsors who use it from now on get this version. Where it is already live, it keeps the version it started with." : "Sponsors will see " + (this.D.name.trim() || "this template") + " in their gallery, add their logo and colours, and run it at the schools they sponsor.";
    this.warnPrimary(this.publishText === "Publish" ? "Publish to sponsors?" : this.publishText + "?", (this.dirty ? "Your changes are saved first. " : "") + text, "publishYes", this.publishText || "Publish");
  }
  private async publish() {
    this.close();
    if ((this.dirty || !this.template) && !(await this.saveDesign())) return;
    const t = this.template as EngagementTemplate;
    this.saving = true;
    this.emit();
    try {
      const published = await publishTemplate(t.id);
      this.template = published;
      this.host.putTemplate(published);
      this.host.notify("Published · sponsors can use " + published.name);
    } finally {
      this.saving = false;
      this.status();
    }
  }
  private exportMenu() {
    this.dialog("Export design", <ExportMenuBody ed={this} />);
  }
  // Makes one export and downloads it: the banner, the overlay, a video, the project ZIP or campaign.json.
  private async output(k: string) {
    const host = this.host, D = this.D;
    if (host.busy.current) return;
    await this.assetJob;
    host.busy.current = true;
    this.dialog("Preparing export", <ProgressBody />, { hideClose: true });
    const progress = (t: string) => {
      const el = $("#progress");
      if (el) el.textContent = t;
    };
    try {
      let blob: Blob, name = fileBase(D);
      const media = this.assets.media, logo = this.assets.logo;
      if (k === "zip") {
        blob = await zip({ ...(await componentFiles()), ...(await packageDesign(D, media, logo)) });
        name += ".zip";
      } else if (k === "json") {
        check(D);
        blob = new Blob([JSON.stringify(manifest(D), null, 2)], { type: "application/json" });
        name += ".json";
      } else if (k === "video") {
        const c = makeCanvas();
        blob = await recordVideo(c, media as HTMLVideoElement, () => art(c, D, media, logo), (v) => progress("Keep this tab visible · " + Math.round(v * 100) + "%"));
        name += blob.type.includes("mp4") ? ".mp4" : ".webm";
      } else {
        const c = makeCanvas();
        art(c, D, media, logo, k === "overlay");
        blob = await png(c);
        name += (k === "overlay" ? "-overlay" : "") + ".png";
      }
      download(blob, name);
      this.close();
      host.notify("Export ready · " + name);
    } catch (e) {
      this.close();
      this.dialog("Export unavailable", <ExportUnavailableBody ed={this} text={(e as Error).message} />);
    } finally {
      host.busy.current = false;
      if (this.open) {
        this.bar();
        this.animation();
      }
    }
  }

  // ------------------------------------------------------------------ every button: the original's act()
  async act(name: string): Promise<void> {
    const [a, b] = name.split(":"), n = Number(b), D = this.D;
    if (this.host.busy.current) return;
    switch (a) {
      case "home":
        if (!this.dirty) return this.gallery();
        return this.dialog("Save your changes?", <SaveChangesBody ed={this} />);
      case "discard":
        this.close();
        return this.gallery();
      case "saveClose":
        await this.saveDesign(true);
        return;
      case "save":
        await this.saveDesign();
        return;
      case "publish":
        return this.publishAsk();
      case "publishYes":
        return this.publish();
      case "reload":
        return this.reload();
      case "close":
        return this.close();
      case "undo":
      case "redo":
        return this.revert(a === "redo");
      case "reset":
        return this.warn("Reset this design?", "Restore the original artwork, colors and campaign details. You can undo this change.", "resetYes", "Reset");
      case "resetYes":
        this.close();
        this.remember();
        // The kind's own template, keeping this one's name and sport.
        this.D = withDefaults({ ...copy(byId(D.id) as CampaignDesign), name: D.name, sport: D.sport });
        return this.refresh(true, false);
      case "kits":
        return this.kitsDialog();
      case "newKit":
        return this.kitForm();
      case "editKit":
        return this.kitForm(b);
      case "saveKit":
        return this.persistKit();
      case "useKit":
        return this.applyKit(b || "");
      case "delKit":
        return this.warn("Delete brand kit?", "Saved designs will keep their colors and logos.", "delKitYes:" + b, "Delete");
      case "delKitYes":
        await this.host.deleteKit(b);
        this.kits = this.kits.filter((k) => k.id !== b);
        if (this.activeKit === b) {
          this.activeKit = "";
          await this.host.selectKit("");
          this.emit();
        }
        return this.kitsDialog();
      case "pane":
        this.tab = b as Pane;
        return this.panel();
      case "look":
        this.remember();
        D.look = b;
        return this.sync();
      case "palette":
        this.remember();
        [D.accent, D.base, D.button] = palettes[n].split(" ");
        D.ink = "#ffffff";
        return this.refresh();
      case "addChoice":
        this.remember();
        D.choices.push("Option " + (D.choices.length + 1));
        return this.refresh();
      case "removeChoice":
        this.remember();
        D.choices.splice(n, 1);
        if (D.correct === n) D.correct = 0;
        else if (D.correct > n) D.correct--;
        return this.refresh();
      case "move":
        this.remember();
        [D.stops[n - 1], D.stops[n]] = [D.stops[n], D.stops[n - 1]];
        return this.refresh();
      case "removeStop":
        this.remember();
        D.stops.splice(n, 1);
        return this.refresh();
      case "addStop":
        this.remember();
        D.stops.push(D.id === "passport" ? ["New location", "checkin", ""] : ["New stop", "follow", ""]);
        return this.refresh();
      case "photo": {
        this.remember();
        const template = byId(D.id) as CampaignDesign;
        Object.assign(D, { asset: b, upload: null, zoom: 100, position: 50, vertical: template.asset === b ? template.vertical : 25 });
        return this.refresh(true);
      }
      case "center":
        this.remember();
        Object.assign(D, { zoom: 100, position: 50, vertical: 50 });
        return this.refresh();
      case "upload":
        return this.nextFile(b);
      case "dropMedia":
        this.remember();
        D.upload = null;
        return this.refresh(true);
      case "dropLogo":
        if (this.host.dialogIsOpen() && this.kitDraft) {
          this.kitDraft.logo = null;
          return this.kitForm(null, true);
        }
        this.remember();
        D.logo = null;
        return this.refresh(true);
      case "play": {
        const v = this.assets.media as HTMLVideoElement;
        if (v.paused) {
          await v.play();
          this.animation();
        } else v.pause();
        return this.bar();
      }
      case "preview":
        return this.preview();
      case "replay":
        this.player?.reset();
        return;
      case "export":
        return this.exportMenu();
      case "out":
        return this.output(b);
    }
  }
}
