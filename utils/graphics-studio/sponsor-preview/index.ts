// The sponsor's live preview of a template (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md §3): the studio's own banner
// drawing with the sponsor's name, logo and colours on it, so the banner changes as they pick. The server draws
// the real banner on save (bannerUrl), from the same design with the same rule (applySponsor in
// backend/src/services/fanhubEngagementTemplate/sponsorTemplateDesign.ts).

import { art, byId, copy, openImg, type CampaignDesign } from "@/utils/graphics-studio/campaigns";
import { studioIdOf, GROUP_LABEL } from "@/utils/graphics-studio/templates";
import { routes } from "@/utils/routes";
import type { SponsorChoice, SponsorTemplate, TemplateColors } from "@/utils/types/engagement-templates";

// A whole colour, as the backend takes it: # and six hex digits.
export const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);

type PreviewTemplate = Pick<SponsorTemplate, "group" | "kind" | "name" | "sport" | "design" | "backgroundUrl" | "backgroundMimeType" | "posterUrl">;

// The template's design as the banner draws it, with the sponsor's choice on it: the sponsor's name in place of
// the template's sample sponsor (in the copy too), their colours, and no drawn mark.
export function sponsorDesign(t: PreviewTemplate, choice: SponsorChoice): CampaignDesign {
  const starter = byId(studioIdOf(t.kind)) as CampaignDesign;
  const design = { ...copy(starter), ...copy(t.design), id: starter.id, group: GROUP_LABEL[t.group], kind: starter.kind, name: t.name, sport: t.sport, logo: null, upload: null } as CampaignDesign;
  const sample = design.brand, name = choice.sponsorName.trim() || sample;
  const named = (text: string) => (sample ? text.split(sample).join(name) : text);
  // A colour still being typed ("#3", "#35d0") can't be drawn: the template's own stands in for it.
  const color = (key: keyof TemplateColors) => (isHex(choice[key]) ? choice[key] : design[key]);
  return {
    ...design,
    accent: color("accent"),
    ink: color("ink"),
    base: color("base"),
    button: color("button"),
    brand: name,
    symbol: "none",
    description: named(design.description),
    reward: named(design.reward),
    prompt: named(design.prompt),
    target: named(design.target),
    stops: design.stops.map(([title, activity, reference]) => [named(title), activity, named(reference)]),
    // An uploaded background is placed as it is (the banner shifts only the library's photos).
    upload: t.backgroundUrl ? new File([], "background") : null,
  };
}

// The banner's fonts, from the studio's files (the sponsor pages don't load the studio's stylesheet).
const FONT_FILES: [string, string, string?][] = [
  ["Oswald", "Oswald_700Bold.ttf"],
  ["Bebas", "BebasNeue_400Regular.ttf"],
  ["Barlow", "BarlowCondensed_700Bold_Italic.ttf"],
  ["Mont", "Montserrat_700Bold.ttf"],
  ["Space", "SpaceGrotesk_700Bold.ttf"],
  ["Caveat", "Caveat_700Bold.ttf"],
  ["StudioInter", "Inter_400Regular.ttf", "400 550"],
  ["StudioInter", "Inter_700Bold.ttf", "600 900"],
];
let fonts: Promise<unknown> | null = null;
export function loadBannerFonts(): Promise<unknown> {
  return (fonts ||= Promise.all(
    FONT_FILES.map(async ([family, file, weight]) => {
      const face = new FontFace(family, `url(${routes.ui.superAdmin.graphicsStudioAsset("fonts/" + file)})`, weight ? { weight } : {});
      document.fonts.add(await face.load());
    }),
  ).catch(() => undefined));
}

// What the banner is drawn on: the template's background (a video's still picture) or its library photo.
export function loadBackground(t: PreviewTemplate, design: CampaignDesign): Promise<HTMLImageElement> {
  const video = t.backgroundMimeType?.startsWith("video/");
  const url = video ? t.posterUrl : t.backgroundUrl;
  return openImg(url || routes.ui.superAdmin.graphicsStudioAsset("assets/" + design.asset + ".webp"));
}

// A logo by its link, or none when it can't be opened (the banner then shows the sponsor's name alone).
export const loadLogo = (url: string | null) => (url ? openImg(url).catch(() => null) : Promise.resolve(null));

export { art };
