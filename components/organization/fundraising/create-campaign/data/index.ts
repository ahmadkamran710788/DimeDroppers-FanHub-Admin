import type {
  CampaignPurpose,
  FundraiserMode,
  PhotoSource,
  PledgeKind,
} from "@/components/organization/fundraising/create-campaign/schema";
import { formatMoney, formatShortDate } from "@/utils/helper";

// A stat's or an arcade game's pledge (Figma 15.4d "Pledge per successful round"). Amounts are plain digits ("5").
export interface Pledge {
  kind: PledgeKind;
  min: string;
  max: string;
}

export interface Challenge extends Pledge {
  description: string;
}

export const NEW_PLEDGE: Pledge = { kind: "OPEN", min: "", max: "" };
export const NEW_CHALLENGE: Challenge = { ...NEW_PLEDGE, description: "" };

// Everything the create wizard (Figma 15.4a–e) asks for. Only the name, team, goal, end date and story are saved;
// the rest is shown but the API has no field for it yet.
export interface WizardForm {
  // 15.4a
  purpose: CampaignPurpose | "";
  name: string;
  teamId: string;
  // Tournament: the team of the event the campaign raises for, picked within a division ("" for every division).
  divisionId: string;
  fanHubTeamId: string;
  // 15.4b
  goal: string;
  startDate: string;
  endDate: string;
  mode: FundraiserMode;
  playerGoal: string;
  // 15.4c
  description: string;
  photoSource: PhotoSource;
  // The picked file's name and a local preview (nothing is uploaded).
  photoName: string;
  photoUrl: string | null;
  // 15.4d
  dollarMatch: boolean;
  statOn: boolean;
  stats: string[];
  statPledges: Record<string, Pledge>;
  arcadeOn: boolean;
  games: string[];
  challenges: Record<string, Challenge>;
  counterPledges: boolean;
}

export const INITIAL_WIZARD: WizardForm = {
  purpose: "",
  name: "",
  teamId: "",
  divisionId: "",
  fanHubTeamId: "",
  goal: "",
  startDate: "",
  endDate: "",
  mode: "TEAM",
  playerGoal: "",
  description: "",
  photoSource: "TEAM",
  photoName: "",
  photoUrl: null,
  dollarMatch: false,
  statOn: false,
  stats: [],
  statPledges: {},
  arcadeOn: false,
  games: [],
  challenges: {},
  counterPledges: false,
};

// Sets one field of the form (and clears its error).
export type UpdateField<F> = <K extends keyof F>(key: K, value: F[K]) => void;

// Each step's title, the line under it and its "What happens next?" note (Figma 15.4a–e).
export const STEPS = [
  {
    title: "Purpose",
    heading: "Create campaign",
    description: "What are you raising money for?",
    info: "Fans see the campaign in Support a Team on the Fan Hub from the start date.",
  },
  {
    title: "Goal",
    heading: "Set your goal",
    description: "How much do you need to raise, and by when?",
    info: "With player goals, each player gets a personal page and fans see a leaderboard.",
  },
  {
    title: "Story",
    heading: "Tell your story",
    description: "Why are you raising funds? Fans read this first.",
    info: "The photo and the story open the campaign page in the app.",
  },
  {
    title: "Add-ons",
    heading: "Campaign add-ons",
    description: "Let supporters boost their donations with matching and pledges.",
    info: "Fans see only the options you turn on when they donate.",
  },
  {
    title: "Review",
    heading: "Review & publish",
    description: "Check the details before fans see the campaign.",
    info: "After you publish, you can share the campaign link with families.",
  },
] as const;

// "2026-11-30T23:59:59.000Z" → "2026-11-30" for the date fields.
export const datePart = (iso: string) => iso.slice(0, 10);

// The campaign runs through the end of the chosen day.
export const endOfDay = (date: string) => `${date}T23:59:59.000Z`;

// "5000.5" → "$5,000.5": an amount field's value with its dollar sign and thousands commas, as Figma shows it.
export const moneyDisplay = (raw: string) => {
  if (!raw) return "";
  const [whole, decimals] = raw.split(".");
  const grouped = whole ? Number(whole).toLocaleString("en-US") : "0";
  return `$${grouped}${decimals !== undefined ? `.${decimals}` : ""}`;
};

// What an amount field keeps of a keystroke: digits with up to 2 decimals, or null to drop it.
export const typedAmount = (text: string) => {
  const v = text.replace(/[^\d.]/g, "");
  return /^\d*(\.\d{0,2})?$/.test(v) ? v : null;
};

// "$5,000" for the review; "—" when empty.
export const moneyText = (raw: string) => (raw && Number(raw) > 0 ? formatMoney(Number(raw)) : "—");

// "Jan 15, 2027 – Mar 31, 2027" (Figma 15.4e "Dates").
export const datesText = (start: string, end: string) =>
  start || end ? `${start ? formatShortDate(start) : "—"} – ${end ? formatShortDate(end) : "—"}` : "—";

// "open" or "$5–$50" / "from $5" (Figma 15.4e "2-Point Makes: open", "3-Point Contest: $5–$50").
export const pledgeText = (p: Pledge) => {
  if (p.kind === "OPEN") return "open";
  if (!p.min) return "limits";
  return p.max ? `${moneyText(p.min)}–${moneyText(p.max)}` : `from ${moneyText(p.min)}`;
};
