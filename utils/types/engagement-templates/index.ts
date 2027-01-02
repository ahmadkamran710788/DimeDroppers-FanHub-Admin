// Engagement templates and sponsor templates (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md, backend branch
// fanhub-engagement-templates). A Super Admin builds a template in the Graphics Studio and publishes it; a
// sponsor changes only four colours, the logo and the name, then puts it live on slots they bought, where it
// runs as a normal Fan Hub challenge with the sponsor's banner.

export type TemplateGroup = "CHALLENGE" | "QUEST" | "PREDICTION" | "VOTING";

export type TemplateKind =
  | "TRIVIA"
  | "SURVEY"
  | "ENGAGEMENT"
  | "CHECKIN"
  | "OFFER"
  | "CONTENT"
  | "JOURNEY"
  | "STREAK"
  | "MILESTONE"
  | "PASSPORT"
  | "WINNER"
  | "SCORE"
  | "PLAYER"
  | "PLAY";

export type TemplateStatus = "DRAFT" | "PUBLISHED" | "RETIRED";

export type ArcadeGame = "FREE_THROW" | "THREE_POINT_CONTEST" | "HORSE" | "TIMED_RACE" | "HOT_STREAK";

export interface TemplateColors {
  accent: string;
  ink: string;
  base: string;
  button: string;
}

// A template's design, in the Graphics Studio's own field names (the studio's campaign without its id, group,
// kind, name, sport and files). Unknown fields are refused.
export interface TemplateDesign extends TemplateColors {
  // A library photo (public/graphics-studio/assets/<asset>.webp), used when there is no uploaded background.
  asset: string;
  brand: string;
  symbol: string;
  headline: string;
  accentLine: string;
  look: string;
  font: string;
  position: number;
  vertical: number;
  zoom: number;
  shade: number;
  scale: number;
  offset: number;
  tilt: number;
  description: string;
  points: number;
  cta: string;
  // Stored, but not used as a date.
  end: string;
  activity: string;
  // Required to publish an arcade template.
  arcadeGame: ArcadeGame | null;
  target: string;
  reward: string;
  instructions: string;
  prompt: string;
  choices: string[];
  correct: number;
  threshold: number;
  stops: [string, string, string][];
  ordered: boolean;
  stepPoints: number;
  count: number | null;
  unit: "game" | "day" | "week" | null;
  // How long it runs after a sponsor publishes it (1–365).
  runDays: number;
}

export interface TemplateMedia {
  backgroundUrl: string | null;
  backgroundMimeType: string | null;
  // A video background's still picture; fans see a banner made from it.
  posterUrl: string | null;
  logoUrl: string | null;
  // The banner drawn by the server from the saved design.
  previewUrl: string | null;
}

// A template as the Super Admin sees it. File links are signed and expire: load the template again rather than
// keeping them.
export interface EngagementTemplate {
  id: string;
  group: TemplateGroup;
  kind: TemplateKind;
  name: string;
  sport: string;
  status: TemplateStatus;
  design: TemplateDesign;
  media: TemplateMedia;
  // Whether it can be published as saved, and why not.
  publishable: boolean;
  publishProblem: string | null;
  // Saved after it was published: sponsors keep the published version until it is published again.
  hasUnpublishedChanges: boolean;
  publishedVersion: number | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  isLast: boolean;
}

export interface Paged<T> {
  items: T[];
  pagination: Pagination;
}

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

export interface KindOption {
  value: TemplateKind;
  // The Graphics Studio's id for it ("engagement").
  studioId: string;
  label: string;
  group: TemplateGroup;
  // Only kinds (and activities) with a live action can be published today.
  publishable: boolean;
  activities: (Option & { publishable: boolean })[];
  choices: { min: number; max: number } | null;
  stops: boolean;
  count: boolean;
  needsTarget: boolean;
}

// GET /options: what the studio offers.
export interface TemplateOptions {
  groups: Option<TemplateGroup>[];
  kinds: KindOption[];
  sports: Option[];
  fonts: Option[];
  looks: Option[];
  symbols: Option[];
  photos: Option[];
  arcadeGames: Option<ArcadeGame>[];
  stopActivities: Option[];
  units: string[];
  limits: { runDays: { min: number; max: number; default: number } } & Record<string, unknown>;
  sponsorCanEdit: string[];
}

export interface SlotRef {
  // DIME_ARCADE or CHALLENGES_QUESTS.
  key: string;
  name: string;
}

// The six fields a sponsor may change. logoAssetId: a Brand Asset's id, "profile" for the profile logo, or null
// for no logo.
export interface SponsorChoice extends TemplateColors {
  sponsorName: string;
  logoAssetId: string | null;
}

// A published template in the sponsor's gallery.
export interface SponsorTemplate {
  id: string;
  versionId: string;
  group: TemplateGroup;
  kind: TemplateKind;
  name: string;
  sport: string;
  design: Omit<TemplateDesign, "correct" | "instructions">;
  previewUrl: string | null;
  backgroundUrl: string | null;
  backgroundMimeType: string | null;
  posterUrl: string | null;
  // The bought slots it can go live on.
  slots: SlotRef[];
  // The editor's starting values for this sponsor (their name, a logo, the template's colours).
  defaults: SponsorChoice & { logoUrl: string | null };
}

// A design the sponsor saved: their choice and the banner the server drew from it.
export interface SponsorDesign extends SponsorChoice {
  id: string;
  template: Omit<SponsorTemplate, "defaults">;
  logoUrl: string | null;
  // Exactly what fans get.
  bannerUrl: string | null;
  // The template was published again since: save the design again to use the new version.
  hasNewerVersion: boolean;
  isTemplateRetired: boolean;
  livePlacements: number;
  createdAt: string;
  updatedAt: string;
}

// A bought slot a design fits.
export interface DesignTarget {
  orderLineId: string;
  orderId: string;
  slot: SlotRef;
  organization: { id: string; name: string | null; logoUrl: string | null };
  event: { id: string; name: string | null } | null;
  packageName: string;
  packageEndsAt: string | null;
  isAvailable: boolean;
  // Why it can't be used, when it can't.
  reason: string | null;
  livePlacement: { id: string; templateName: string } | null;
}

export type PlacementStatus = "LIVE" | "STOPPED" | "ENDED";

export type PlacementStoppedBy = "SPONSOR" | "ORGANISATION" | "SUPER_ADMIN" | "SYSTEM";

// A template live (or once live) on one bought slot.
export interface TemplatePlacement {
  id: string;
  templateId: string;
  templateName: string;
  designId: string | null;
  sponsorName: string;
  challengeId: string | null;
  status: PlacementStatus;
  stoppedBy: PlacementStoppedBy | null;
  bannerUrl: string;
  slot: SlotRef;
  organization: { id: string; name: string | null };
  event: { id: string; name: string | null } | null;
  startsAt: string;
  endsAt: string;
  stoppedAt: string | null;
}

// POST /designs/:id/publish answers 200 even when a slot is refused: read each result.
export interface PublishResults {
  live: number;
  results: { orderLineId: string; isLive: boolean; message: string; placement: TemplatePlacement | null }[];
}

// On an organisation's challenge: set when a sponsor's template runs it; the organisation can only switch it
// on or off.
export interface ChallengeSponsorTemplate {
  placementId: string;
  kind: TemplateKind;
  bannerUrl: string;
  colors: TemplateColors;
  sponsor: { name: string; logoUrl: string | null };
  buttonLabel: string;
  rewardText: string;
}
