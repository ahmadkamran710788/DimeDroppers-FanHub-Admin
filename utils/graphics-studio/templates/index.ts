// The Campaigns tab's templates on the backend (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md §2): a Super Admin saves
// an engagement template (a campaign of the studio), publishes it to sponsors, retires it. This module is the
// studio's only link to those endpoints, and turns a template into the studio's campaign design and back.

import { backendRequest, type BackendResult, type QueryParams } from "@/utils/backend-request";
import { byId, copy, type CampaignDesign } from "@/utils/graphics-studio/campaigns";
import { routes } from "@/utils/routes";
import type { EngagementTemplate, KindOption, Paged, TemplateDesign, TemplateGroup, TemplateKind, TemplateOptions, TemplatePlacement, TemplateStatus } from "@/utils/types/engagement-templates";

export const GROUP_LABEL: Record<TemplateGroup, string> = { CHALLENGE: "Challenges", QUEST: "Quests", PREDICTION: "Predictions", VOTING: "Voting" };

export const STATUS_LABEL: Record<TemplateStatus, string> = { DRAFT: "Draft", PUBLISHED: "Published", RETIRED: "Retired" };

// The design fields the backend keeps, in its order. Anything else on a campaign (its id, group, kind, name,
// sport and files) is sent beside the design or as media; unknown fields are refused.
const DESIGN_KEYS = ["asset", "brand", "symbol", "headline", "accentLine", "accent", "ink", "base", "button", "look", "font", "position", "vertical", "zoom", "shade", "scale", "offset", "tilt", "description", "points", "cta", "end", "activity", "arcadeGame", "target", "reward", "instructions", "prompt", "choices", "correct", "threshold", "stops", "ordered", "stepPoints", "count", "unit", "runDays"] as const satisfies readonly (keyof TemplateDesign)[];

// The studio's id for a kind ("ENGAGEMENT" → "engagement") and back: the backend's kinds are the studio's 14
// templates by name.
export const studioIdOf = (kind: TemplateKind) => kind.toLowerCase();
export const kindOf = (studioId: string) => studioId.toUpperCase() as TemplateKind;

// A failed call as the Error the studio shows: the first field problem when there is one, else the message.
export class TemplateError extends Error {
  status: number;
  constructor(result: BackendResult<unknown>) {
    super(result.errors?.[0]?.message || result.message || "Something went wrong, please try again.");
    this.status = result.status;
  }
}

async function call<T>(method: "GET" | "POST" | "PUT" | "DELETE", endpoint: string, options: { params?: QueryParams; body?: unknown } = {}): Promise<T> {
  const result = await backendRequest<T>(method, endpoint, options);
  if (result.message !== undefined) throw new TemplateError(result);
  return result.data as T;
}

export const loadOptions = () => call<TemplateOptions>("GET", routes.api.engagementTemplateOptions);

// Every template, newest change first, page by page (100 is the largest page).
export async function loadTemplates(): Promise<EngagementTemplate[]> {
  const all: EngagementTemplate[] = [];
  for (let page = 1; ; page++) {
    const { items, pagination } = await call<Paged<EngagementTemplate>>("GET", routes.api.engagementTemplates, { params: { page, limit: 100 } });
    all.push(...items);
    if (pagination.isLast || !items.length) return all;
  }
}

export const getTemplate = (id: string) => call<EngagementTemplate>("GET", routes.api.engagementTemplate(id));
export const duplicateTemplate = (id: string) => call<EngagementTemplate>("POST", routes.api.engagementTemplateDuplicate(id));
export const publishTemplate = (id: string) => call<EngagementTemplate>("POST", routes.api.engagementTemplatePublish(id));
export const retireTemplate = (id: string) => call<EngagementTemplate>("POST", routes.api.engagementTemplateRetire(id));
export const deleteTemplate = (id: string) => call<{ id: string }>("DELETE", routes.api.engagementTemplate(id));
export const loadPlacements = (params: QueryParams) => call<Paged<TemplatePlacement>>("GET", routes.api.engagementTemplatePlacements, { params });
export const stopPlacement = (id: string) => call<TemplatePlacement>("POST", routes.api.engagementTemplatePlacementStop(id));

// ------------------------------------------------------------------ template ↔ campaign

// A template as the studio's campaign: the kind's own template (for its group and kind names) with the saved
// design on it. Its files are fetched when it opens in the editor (openFiles).
export function toCampaign(t: EngagementTemplate): CampaignDesign {
  const starter = byId(studioIdOf(t.kind)) as CampaignDesign;
  const { count, unit, ...design } = t.design;
  const d: CampaignDesign = { ...copy(starter), ...copy(design), id: starter.id, group: GROUP_LABEL[t.group], kind: starter.kind, name: t.name, sport: t.sport, logo: null, upload: null };
  if (count) d.count = count;
  else delete d.count;
  if (unit) d.unit = unit;
  else delete d.unit;
  return d;
}

// What PUT and POST take: the name, the sport and the design without its files.
export function toBody(d: CampaignDesign) {
  const source = d as CampaignDesign & Record<string, unknown>;
  const design = Object.fromEntries(DESIGN_KEYS.map((k) => [k, source[k]])) as Record<string, unknown>;
  design.count = d.count ?? null;
  design.unit = d.unit ?? null;
  design.arcadeGame = d.arcadeGame || null;
  design.runDays = d.runDays ?? 30;
  return { name: d.name.trim(), sport: d.sport, design };
}

// The kinds and activities that can be published today, for the Publish button and the editor's hints.
export function liveRule(options: TemplateOptions | null, d: CampaignDesign): { kind?: KindOption; canPublish: boolean; problem: string } {
  const kind = options?.kinds.find((k) => k.studioId === d.id);
  if (!kind?.publishable) return { kind, canPublish: false, problem: "This kind can't go live yet. Only Fan engagement with an arcade round, a vote or a prediction can be published." };
  const activity = kind.activities.find((a) => a.value === d.activity);
  if (!activity?.publishable) return { kind, canPublish: false, problem: `${activity?.label || "This activity"} can't go live yet. Choose an arcade round, a vote or a prediction in Setup.` };
  if (d.activity === "arcade" && !d.arcadeGame) return { kind, canPublish: false, problem: "Choose the arcade game in Setup." };
  if (!d.points) return { kind, canPublish: false, problem: "Set how many Dimes the fan earns in Setup." };
  return { kind, canPublish: true, problem: "" };
}

// ------------------------------------------------------------------ files

// A fingerprint of a file, to tell on save whether the logo or background changed since the template opened
// (an undo copies the design, so the same file may come back as another object).
async function fingerprint(file: Blob | null): Promise<string> {
  if (!file) return "";
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return file.type + ":" + Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export interface TemplateFiles {
  logo: string;
  background: string;
}
export const NO_FILES: TemplateFiles = { logo: "", background: "" };

const extension: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

async function fetchFile(url: string, name: string, type?: string | null): Promise<File> {
  const res = await fetch(url);
  if (!res.ok) throw Error("This template's files could not be loaded. Try again.");
  const blob = await res.blob();
  const mime = type || blob.type;
  return new File([blob], name + "." + (extension[mime] || "bin"), { type: mime });
}

// A template ready for the editor: the campaign with its logo and background as files, and their fingerprints.
export async function openFiles(t: EngagementTemplate): Promise<{ design: CampaignDesign; files: TemplateFiles }> {
  const design = toCampaign(t);
  const [logo, upload] = await Promise.all([t.media.logoUrl ? fetchFile(t.media.logoUrl, "logo") : null, t.media.backgroundUrl ? fetchFile(t.media.backgroundUrl, "background", t.media.backgroundMimeType) : null]);
  design.logo = logo;
  design.upload = upload;
  const [a, b] = await Promise.all([fingerprint(logo), fingerprint(upload)]);
  return { design, files: { logo: a, background: b } };
}

interface SaveInput {
  // The template being saved; none for a new one (a campaign from "Open project" or a Partner Offer).
  id?: string;
  updatedAt?: string;
  design: CampaignDesign;
  // The files the template had when it opened or was last saved.
  files: TemplateFiles;
  // A still picture of a video background: the backend needs one with the video.
  poster?: () => Promise<Blob>;
}

// Saves a campaign as a template: the design first (PUT with the time it was loaded, so another person's save
// in between is refused with 409), then any changed logo or background. Answers the template as saved and the
// fingerprints of its files.
export async function saveTemplate({ id, updatedAt, design: d, files, poster }: SaveInput): Promise<{ template: EngagementTemplate; files: TemplateFiles }> {
  const body = toBody(d);
  let template = id
    ? await call<EngagementTemplate>("PUT", routes.api.engagementTemplate(id), { body: { ...body, ...(updatedAt && { updatedAt }) } })
    : await call<EngagementTemplate>("POST", routes.api.engagementTemplates, { body: { kind: kindOf(d.id), ...body } });

  const [logo, background] = await Promise.all([fingerprint(d.logo), fingerprint(d.upload)]);
  const form = new FormData();
  if (logo && logo !== files.logo) form.append("logo", d.logo as Blob, "logo." + (extension[(d.logo as Blob).type] || "png"));
  if (background && background !== files.background) {
    const upload = d.upload as File;
    form.append("background", upload, "background." + (extension[upload.type] || "bin"));
    if (upload.type.startsWith("video/")) {
      if (!poster) throw Error("A video background needs a still picture. Try saving again.");
      form.append("poster", await poster(), "poster.jpg");
    }
  }
  if ([...form.keys()].length) template = await call<EngagementTemplate>("POST", routes.api.engagementTemplateMedia(template.id), { body: form });
  if (!background && template.media.backgroundUrl) template = await call<EngagementTemplate>("DELETE", routes.api.engagementTemplateMediaSlot(template.id, "background"));
  if (!logo && template.media.logoUrl) template = await call<EngagementTemplate>("DELETE", routes.api.engagementTemplateMediaSlot(template.id, "logo"));
  return { template, files: { logo, background } };
}

// A new template of a kind for a sport: the studio's own template of that kind, as a draft.
export function createDraft(studioId: string, sport: string) {
  const d = copy(byId(studioId) as CampaignDesign);
  d.sport = sport;
  return saveTemplate({ design: d, files: NO_FILES });
}
