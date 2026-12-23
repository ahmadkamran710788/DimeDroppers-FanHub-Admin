// Recognitions and their templates: /fanhub/org/recognitions and /fanhub/org/recognition-wall-templates
// (FANHUB_ORG_RECOGNITIONS_FRONTEND.md, FANHUB_RECOGNITION_TEMPLATES_AND_RULES.md).

// What the panel creates: player recognitions.
export type PlayerCategory = "PLAYER";
export type PlayerTemplateKey = "PLAYER_GAME" | "PLAYER_PROFILE";
// Donor and sponsor recognitions are created by the backend when a donation is paid or a sponsor package goes
// active (FANHUB_DONOR_SPONSOR_RECOGNITION_CARDS_ADMIN.md); the panel only lists and deletes them.
export type AutomaticTemplateKey = "DONOR_DONATION" | "SPONSOR_PACKAGE";
export type RecognitionCategory = PlayerCategory | "DONOR" | "SPONSOR" | "COACH";
export type RecognitionTemplateKey = PlayerTemplateKey | AutomaticTemplateKey;
export type RecognitionStatus = "DRAFT" | "PUBLISHED";
export type AwardBadge =
  | "HUSTLE"
  | "TEAMWORK"
  | "CHARACTER"
  | "FAN_LOVE"
  | "GAME_CHANGER"
  | "PLAYER_OF_THE_GAME"
  | "ATHLETE_OF_THE_MONTH"
  | "RISING_STAR"
  | "LEADERSHIP"
  | "THANK_YOU";

// How a person is referred to: the Recognized By person (TEAM_ROLE / ROSTER_STAFF / ROSTER_PARENT) or
// the player (FANHUB_PLAYER = a fan holding the PLAYER role, ROSTER_PLAYER = a school roster player,
// TOURNAMENT_PLAYER = a tournament roster row, FanHubPlayer id). A tournament only uses TEAM_ROLE givers.
export type RecognitionRefType =
  | "TEAM_ROLE"
  | "ROSTER_STAFF"
  | "ROSTER_PARENT"
  | "FANHUB_PLAYER"
  | "ROSTER_PLAYER"
  | "TOURNAMENT_PLAYER";

export interface RecognitionRef {
  type: RecognitionRefType;
  id: string;
}

// One template: its layout (blocks top to bottom) and which fields a recognition must / must not send.
export interface RecognitionWallTemplate {
  id: string;
  category: PlayerCategory;
  template: PlayerTemplateKey;
  templateJson: { cardOrder: string[]; required: string[]; notAllowed: string[] };
  createdAt: string;
}

// The body of POST (create) and PATCH (a full replace). `eventId` is required for a tournament, never sent by a school.
export interface RecognitionBody {
  eventId?: string;
  category: PlayerCategory;
  template: PlayerTemplateKey;
  status: RecognitionStatus;
  awardBadge: AwardBadge;
  description: string;
  recognizedBy: RecognitionRef;
  player: RecognitionRef;
  scheduleEventId?: string;
  // The card colour, #RRGGBB (required).
  hexColor: string;
  // ATHLETE_OF_THE_MONTH only: the month it's for, "YYYY-MM".
  period?: string;
}

// A donor card's fan (presigned photo, null without one) and the paid donation (dollars, after any partial refund).
export interface RecognitionDonor {
  fanId: string;
  name: string;
  profileUrl: string | null;
}

export interface RecognitionDonation {
  id: string;
  amount: number;
  donatedAt: string;
  campaign: { id: string; title: string };
}

// A sponsor card's sponsor, with the same logo set as the Sponsors screen (any URL may be null).
export interface RecognitionSponsor {
  sponsorId: string;
  name: string;
  logoUrl: string | null;
  logos?: {
    mainLogo?: string | null;
    mainLogoUrl?: string | null;
    logoUrl?: string | null;
    logoWhiteUrl?: string | null;
    badgeUrl?: string | null;
    label?: string | null;
  } | null;
}

export type SponsorTier = "COMMUNITY_PARTNER" | "FAN_ENGAGEMENT_PARTNER" | "PRESENTING_PARTNER";

export interface RecognitionSponsorPackage {
  orderId: string;
  name: string;
  tier: SponsorTier | null;
  // A tournament's card: the event the package was bought for.
  eventName: string | null;
  activatedAt: string;
}

// A recognition as the API returns it, with the card data filled in from the ids. On a donor or sponsor card
// the giver and player are all null, and `donor` + `donation` or `sponsor` + `sponsorPackage` are set instead.
export interface Recognition {
  // The tournament event; null for a school.
  eventId?: string | null;
  id: string;
  category: RecognitionCategory;
  template: RecognitionTemplateKey;
  status: RecognitionStatus;
  awardBadge: AwardBadge;
  description: string;
  createdAt: string;
  recognizedBy: { type: RecognitionRefType | null; id: string | null; name: string | null; role: string | null };
  player: {
    type: RecognitionRefType | null;
    id: string | null;
    name: string | null;
    jerseyNumber: string | null;
    position: string | null;
    grade: string | null;
    teamName: string | null;
    // The player's linked Fan Hub account (presigned avatar URL); null without one.
    fan?: { name: string | null; profileUrl: string | null } | null;
  };
  scheduleEventId: string | null;
  // ATHLETE_OF_THE_MONTH: the month it's for, "YYYY-MM".
  period?: string | null;
  // The card colour (#RRGGBB); missing / null on older rows = the template's.
  hexColor?: string | null;
  // The resolved team, and its sport and school.
  teamId?: string | null;
  sport?: string | null;
  schoolName?: string | null;
  game: {
    startUtc: string;
    home: { name: string; logoUrl: string | null };
    away: { name: string; logoUrl: string | null };
  } | null;
  donor?: RecognitionDonor | null;
  donation?: RecognitionDonation | null;
  sponsor?: RecognitionSponsor | null;
  sponsorPackage?: RecognitionSponsorPackage | null;
}

// A player recognition: the one kind the panel creates and edits, with its giver and player always set.
export type PlayerRecognitionRow = Omit<Recognition, "category" | "template" | "recognizedBy" | "player"> & {
  category: PlayerCategory;
  template: PlayerTemplateKey;
  recognizedBy: RecognitionRef & { name: string; role: string };
  player: RecognitionRef & {
    name: string;
    jerseyNumber: string | null;
    position: string | null;
    grade: string | null;
    teamName: string | null;
    fan?: { name: string | null; profileUrl: string | null } | null;
  };
};

export const isPlayerRecognition = (r: Recognition): r is PlayerRecognitionRow =>
  r.template === "PLAYER_GAME" || r.template === "PLAYER_PROFILE";

// A recognition the backend made (donor or sponsor): it can only be deleted.
export const isAutomaticRecognition = (r: Pick<Recognition, "template">) =>
  r.template === "DONOR_DONATION" || r.template === "SPONSOR_PACKAGE";

export interface Paged<T> {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number; isLast: boolean };
}
