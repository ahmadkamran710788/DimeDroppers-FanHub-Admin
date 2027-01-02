// The sponsor's template calls (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md §3). These endpoints answer their object
// or list straight in `data` (not in data[0] like the older sponsor endpoints), and a failure keeps the
// backend's own message so it reaches the screen untouched.

import { backendRequest, type BackendResult, type QueryParams } from "@/utils/backend-request";
import { routes } from "@/utils/routes";
import type { DesignTarget, Paged, PlacementStatus, PublishResults, SponsorChoice, SponsorDesign, SponsorTemplate, TemplateGroup, TemplatePlacement } from "@/utils/types/engagement-templates";

export type TemplateCall<T> = BackendResult<T>;

export const PAGE_SIZE = 12;

export interface GalleryQuery {
  group?: TemplateGroup;
  sport?: string;
  search?: string;
  page: number;
}

export const loadGallery = ({ group, sport, search, page }: GalleryQuery) =>
  backendRequest<Paged<SponsorTemplate>>("GET", routes.api.sponsorTemplates, { params: { group, sport, search: search?.trim() || undefined, page, limit: PAGE_SIZE } as QueryParams });

export const loadDesigns = (page: number) => backendRequest<Paged<SponsorDesign>>("GET", routes.api.sponsorTemplateDesigns, { params: { page, limit: PAGE_SIZE } });

// A new design from a template (fields left out take the template's defaults for this sponsor), or a change to
// one. An empty change redraws the banner on the template's newest version.
export const createDesign = (templateId: string, choice: SponsorChoice) => backendRequest<SponsorDesign>("POST", routes.api.sponsorTemplateDesigns, { body: { templateId, ...choice } });
export const updateDesign = (id: string, choice: Partial<SponsorChoice>) => backendRequest<SponsorDesign>("PATCH", routes.api.sponsorTemplateDesign(id), { body: choice });
export const deleteDesign = (id: string) => backendRequest<{ id: string }>("DELETE", routes.api.sponsorTemplateDesign(id));

export const loadTargets = (designId: string) => backendRequest<DesignTarget[]>("GET", routes.api.sponsorTemplateDesignTargets(designId));
export const publishDesign = (designId: string, orderLineIds: string[]) => backendRequest<PublishResults>("POST", routes.api.sponsorTemplateDesignPublish(designId), { body: { orderLineIds } });

export const loadPlacements = (status: PlacementStatus | undefined, page: number) => backendRequest<Paged<TemplatePlacement>>("GET", routes.api.sponsorTemplatePlacements, { params: { status, page, limit: PAGE_SIZE } as QueryParams });
export const stopPlacement = (id: string) => backendRequest<TemplatePlacement>("POST", routes.api.sponsorTemplatePlacementStop(id));

// A failed call's text: the first field problem, else the message.
export const problemOf = (result: TemplateCall<unknown>) => result.errors?.[0]?.message || result.message || "Something went wrong, please try again.";
