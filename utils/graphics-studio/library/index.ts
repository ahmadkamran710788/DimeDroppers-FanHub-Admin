// What the studio's library shows and how it is filtered: the tabs, category buttons, filter lists and the
// search. A port of the library half of the developer's app.js (its `G` state, `renderCards` and helpers),
// with the same rules, so a search or a filter finds the same templates in the same order.

import { Brands } from "@/utils/graphics-studio/brands";
import { catalog, groups, looks, type CampaignDesign } from "@/utils/graphics-studio/campaigns";
import { Catalog } from "@/utils/graphics-studio/catalog";
import type { IconName } from "@/utils/graphics-studio/icons";
import { Partner } from "@/utils/graphics-studio/partner";
import type { KitRecord } from "@/utils/graphics-studio/store";
import { STATUS_LABEL, toCampaign } from "@/utils/graphics-studio/templates";
import type { EngagementTemplate } from "@/utils/types/engagement-templates";
import type { Design, FormatKey } from "@/utils/graphics-studio/types";

export type StudioTab = "templates" | "offers" | "campaigns" | "sports" | "saved" | "favorites";
export type SizeKey = Exclude<FormatKey, "phone">;
export type KitKind = "brand" | "school";

// The library's state (`G` in the original). "all" means a filter is off.
export interface LibraryState {
  tab: StudioTab;
  // A category button: an industry (Brands), a kind of post or "schedules" (Sports), a campaign group.
  cat: string;
  pack: string;
  sport: string;
  format: SizeKey;
  // The search text.
  q: string;
  goal: string;
  role: string;
  service: string;
  // Campaigns: a template's status on the backend (Draft, Published, Retired).
  status: string;
  // How many cards are shown; "Show more" adds 24.
  limit: number;
  // Campaigns: cards as a grid or a list.
  display?: "grid" | "list";
}

export const initialLibrary = (): LibraryState => ({ tab: "templates", cat: "all", pack: "all", sport: "all", format: "portrait", q: "", goal: "all", role: "all", service: "all", status: "all", limit: 24 });

// What "Clear filters" and a change of tab set back.
export const clearedFilters = (): Pick<LibraryState, "cat" | "pack" | "sport" | "q" | "goal" | "role" | "service" | "status" | "limit"> => ({ cat: "all", pack: "all", sport: "all", q: "", goal: "all", role: "all", service: "all", status: "all", limit: 24 });

export const isFiltered = (g: LibraryState) => (["cat", "pack", "sport", "goal", "role", "service", "status"] as const).some((k) => g[k] !== "all") || !!g.q;

// label, width, height, ratio for every size; `phone` is the Partner Offers screen.
export const sizes: Record<FormatKey, [string, number, number, string]> = { ...Catalog.sizes, phone: ["Mobile", 1170, 2544, "390 × 848"] };
export const fmtMenus: Record<string, string> = Object.fromEntries(Object.entries(Catalog.sizes).map(([k, r]) => [k, `${r[0]} ${r[3]}`]));
// A dropdown's choices: "all" with its own title, then each value as itself.
export const optList = (arr: string[], title: string): Record<string, string> => ({ all: title, ...Object.fromEntries(arr.map((v) => [v, v])) });
export const sports = [...new Set(Catalog.teams.map((r) => r[3]))].sort();

export const TABS: [StudioTab, string, IconName][] = [["templates", "Brands", "grid"], ["offers", "Partner Offers", "phone"], ["campaigns", "Campaigns", "layers"], ["sports", "Sports", "ball"], ["saved", "Saved designs", "folder"], ["favorites", "Favorites", "heart"]];
// Category buttons: value, title, icon.
export const catBtns: [string, string, IconName][] = [["all", "All templates", "grid"], ["0", "Game Day", "flag"], ["1", "Score Update", "score"], ["schedules", "Schedules", "calendar"], ["5", "Award", "trophy"], ["6", "Commitment", "cap"], ["7", "Announcement", "speaker"]];
export const mainCats: [string, string, IconName][] = [["all", "All brands", "grid"], ["Restaurants", "Restaurants", "food"], ["Healthcare", "Healthcare", "health"], ["Insurance", "Insurance", "shield"], ["Dental", "Dental", "dental"], ["Automotive", "Automotive", "auto"], ["Clothing", "Clothing", "shirt"], ["Electronics", "Electronics", "device"]];
// The industries without a button of their own: the "More industries" dropdown.
export const extraIndustries = Brands.industries.filter((x) => !mainCats.some(([n]) => n === x));
// The campaign groups a ?tab= or ?category= link can name (the Campaigns tab itself comes in a later phase).
export const CAMPAIGN_GROUPS = ["Challenges", "Quests", "Predictions", "Voting"];

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "design";
export const isBrand = (d?: { kind?: string } | null) => d?.kind === "brand";
// A Partner Offer: a brand design on the phone screen (channels 16 and 17).
export const isPO = (d?: Design | null) => Partner.is(d);
export const brandView = (g: LibraryState) => g.tab === "templates" || g.tab === "offers";
export const mixedView = (g: LibraryState) => g.tab === "saved" || g.tab === "favorites";
export const categoryName = (d: Design) => (isPO(d) ? Partner.channels[d.k - 16] + " offer" : isBrand(d) ? Brands.names[d.k - 8] : Catalog.categories[d.k]);
export const packList = (d: Design) => (isPO(d) ? Partner.looks : isBrand(d) ? Brands.looks : Catalog.packs);

export interface LibraryItem {
  id: string;
  data: Design;
  // Saved designs only: the stored preview and when it was saved.
  thumb?: string;
  updated?: number;
}

// A campaign in the library: a template on the backend ("campaign-<template id>"), its banner as the server
// drew it (`thumb`, for a template with its own logo or background, which the card can't draw without
// fetching them) and when it last changed.
export interface CampaignItem {
  id: string;
  campaign: CampaignDesign;
  template: EngagementTemplate;
  thumb?: string;
  updated?: number;
}

export type LibraryEntry = LibraryItem | CampaignItem;
export const isCampaignItem = (item: LibraryEntry): item is CampaignItem => "campaign" in item;

// The Campaigns tab's cards: the templates on the backend, newest change first.
export const campaignItem = (t: EngagementTemplate): CampaignItem => ({ id: "campaign-" + t.id, campaign: toCampaign(t), template: t, thumb: (t.media.logoUrl || t.media.backgroundUrl) && t.media.previewUrl ? t.media.previewUrl : undefined, updated: Date.parse(t.updatedAt) });
export const campaignItems = (templates: EngagementTemplate[]): CampaignItem[] => templates.map(campaignItem);
// The Campaigns tab's status filter.
export const statusNames = Object.values(STATUS_LABEL);
// The category buttons of the Campaigns tab: every group with its icon.
export const campaignCategories: [string, string, IconName][] = [["all", "All campaigns", "grid"], ...Object.entries(groups).map(([k, v]): [string, string, IconName] => [k, k, v])];
// The five design styles by their names ("Rush", "Summit", "Rally", "Classic", "Edge").
export const campaignLayouts = Object.values(looks);
// Saved designs and Favorites: every pack and every sport or specialty, across the four collections.
export const allPacks = [...new Set([...Brands.looks, ...Partner.looks, ...Catalog.packs, ...campaignLayouts])];
export const allSpecialties = [...new Set([...sports, ...catalog.map((d) => d.sport), ...Brands.profiles.map((r) => r.specialty)])].sort();

// The template a favourite's id names, as its card shows it (with the active kit on it): a campaign, a Brands
// template or a Sports template. Undefined for an id that no longer names anything.
export function favoriteItem(id: string, format: SizeKey, getKit: GetKit, templates: EngagementTemplate[]): LibraryEntry | undefined {
  if (id.startsWith("campaign-")) {
    const t = templates.find((x) => x.id === id.slice(9));
    return t && campaignItem(t);
  }
  const offer = Partner.all.find((p) => Partner.id(...p) === id);
  if (offer) return { id, data: prepare(Partner.make(...offer), getKit) };
  const pair = Brands.all.find(([s, k]) => Brands.id(s, k) === id);
  if (pair) return { id, data: prepare(Brands.make(...pair, format), getKit) };
  const sport = Catalog.all[+id];
  if (sport) return { id, data: prepare(Catalog.make(...sport, format), getKit) };
}

type GetKit = (type: KitKind) => KitRecord | undefined;

// A template as the library and the editor start from it: with the active kit's names and colours, and on a
// Sports design the active brand as its sponsor when it has none.
export function prepare(sample: Design, getKit: GetKit): Design {
  const d = Catalog.withBrand(sample, getKit(isBrand(sample) ? "brand" : "school"));
  const brandKit = getKit("brand");
  if (!isBrand(d) && brandKit && !d.sponsor.enabled) {
    const z = brandKit.brand;
    d.sponsor = { name: z.school, tag: "Presented by", enabled: true, logo: z.logo };
  }
  return d;
}

// Every template of the Brands, Partner Offers or Sports tab, in the library's order (at the chosen size).
export function templateItems(g: LibraryState): LibraryItem[] {
  if (g.tab === "offers") return Partner.all.map(([i, k]) => ({ id: Partner.id(i, k), data: Partner.make(i, k) }));
  if (g.tab === "templates") return Brands.all.map(([i, k]) => ({ id: Brands.id(i, k), data: Brands.make(i, k, g.format) }));
  if (g.tab === "sports") return Catalog.all.map(([k, p], i) => ({ id: String(i), data: Catalog.make(k, p, g.format) }));
  return [];
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[-’']/g, "");

// The items the filters and the search keep. Every word of the search must be found somewhere in the
// template's names, text, industry and tags.
export function filterItems(list: LibraryEntry[], g: LibraryState, getKit: GetKit): LibraryEntry[] {
  const personal = g.tab === "saved";
  const terms = norm(g.q).trim().split(/\s+/);
  return list.filter((item) => {
    if (isCampaignItem(item)) {
      const c = item.campaign;
      const status = STATUS_LABEL[item.template.status];
      if ((g.cat !== "all" && g.cat !== c.group) || (g.sport !== "all" && g.sport !== c.sport) || (g.pack !== "all" && g.pack !== looks[c.look]) || (g.role !== "all" && g.role !== "Campaigns") || (g.status !== "all" && g.status !== status)) return false;
      const str = norm([c.name, c.group, c.kind, c.brand, c.sport, c.headline, c.accentLine, c.description, c.activity, c.look, c.target, looks[c.look], status].join(" "));
      return terms.every((t) => str.includes(t));
    }
    const d = item.data;
    const { k, p } = d, ad = isBrand(d), r = Brands.profiles[d.sector as number], po = isPO(d), role = po ? Partner.channels[k - 16] : ad ? Brands.audience[k - 8] : "";
    if ((g.pack !== "all" && packList(d)[p] !== g.pack) || (g.sport !== "all" && g.sport !== d.text.sport)) return false;
    if (g.role !== "all" && (mixedView(g) ? (po ? "Partner Offers" : ad ? "Brands" : "Sports") : role) !== g.role) return false;
    if (ad) {
      if ((g.cat !== "all" && g.cat !== r.industry) || (g.service !== "all" && !r.service.includes(g.service)) || (g.goal !== "all" && g.goal !== categoryName(d))) return false;
    } else if (!(g.cat === "all" || g.cat === String(k) || (g.cat === "schedules" && Catalog.schedule(k)))) return false;
    const extra = ad
      ? [r.industry, r.name, r.tags, r.service.join(" "), role, po ? [d.text.line1, d.text.line2, d.text.highlight, d.text.qualifier, d.text.benefit, d.text.terms, "partner offers mobile wallet"].join(" ") : role === "Sponsorship" ? "sponsor" : "affiliate", d.text.code, d.text.cta].join(" ")
      : k === 0 ? "gameday matchup game day" : k === 1 ? "final halftime live score update" : k === 5 ? "player of the week award awards mvp spotlight" : k === 6 ? "commitment committed college" : k === 7 ? "tryouts announcement event" : "schedules";
    const str = norm([categoryName(d), packList(d)[p], d.title, d.text.sport, d.text.title, d.text.body, d.text.athlete, d.brand.school, d.brand.team, d.sponsor.name, personal ? "" : getKit(ad ? "brand" : "school")?.brand.school, extra].join(" "));
    return terms.every((t) => str.includes(t));
  });
}
