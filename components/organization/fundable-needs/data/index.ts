import {
  Building2,
  Bus,
  ClipboardList,
  Dumbbell,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Shirt,
  Ticket,
  Timer,
  Trophy,
  Utensils,
  Video,
  type LucideIcon,
} from "lucide-react";
import { formatInstantDate, formatShortDate } from "@/utils/helper";
import { centsToInput, dollarsToCents, placeLabel } from "@/utils/needs";
import type {
  BrandDisplay,
  ContributionStatus,
  Need,
  NeedCard,
  NeedDetail,
  NeedDetailValues,
  NeedEventOption,
  NeedField,
  NeedStatus,
} from "@/utils/types/needs";

// Organisation Fundable Needs and Virtual Cards: labels and look for what the API sends
// (docs/endpoints/FANHUB_FUNDABLE_NEEDS_FRONTEND.md §4).

// Shown on the parts of the design the API doesn't support yet (they stay visible, disabled).
export const COMING_SOON = "Coming soon";

export const NEEDS_PAGE_SIZE = 20;
export const CARDS_PAGE_SIZE = 20;

// The API's text limits for a need.
export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 2000;
export const WHY_MAX = 2000;
// And for a subcategory's details.
export const DETAIL_TEXT_MAX = 500;
export const DETAIL_NUMBER_MAX = 1_000_000;

// A need's saved details as the form's typed text, by field key (money as dollars).
export const detailInputs = (details: NeedDetail[] | undefined): Record<string, string> =>
  Object.fromEntries(
    (details ?? [])
      .filter((d) => d.value !== null)
      .map((d) => [d.key, d.type === "MONEY" ? centsToInput(Number(d.value)) : String(d.value)])
  );

// The typed details as the API takes them (numbers, money in cents), without the empty ones.
export function detailValues(fields: NeedField[], typed: Record<string, string>): NeedDetailValues {
  const values: NeedDetailValues = {};
  for (const { key, type } of fields) {
    const text = (typed[key] ?? "").trim();
    if (!text) continue;
    const value = type === "NUMBER" ? Number(text) : type === "MONEY" ? dollarsToCents(text) : text;
    if (!Number.isNaN(value)) values[key] = value;
  }
  return values;
}

// A category's icon and a short line on what it pays for, by its code (names change, codes don't). The
// categories themselves come from GET /options; one this list doesn't know gets a generic look.
const LOOKS: Record<string, { icon: LucideIcon; description: string }> = {
  UNIFORMS_AND_APPAREL: { icon: Shirt, description: "Game uniforms, practice gear, footwear and team bags." },
  AWARDS_AND_RECOGNITION: { icon: Trophy, description: "Trophies, medals, rings, banners and senior nights." },
  EQUIPMENT_AND_UNIFORMS: { icon: Dumbbell, description: "Balls, protective gear and training equipment." },
  REGISTRATION_AND_ACCESS: { icon: Ticket, description: "Season dues, entry fees, scholarships and family tickets." },
  TRAVEL_AND_TRANSPORTATION: { icon: Bus, description: "Buses, hotels, flights, fuel and parking." },
  FOOD_AND_HYDRATION: { icon: Utensils, description: "Team meals, snacks, water and sports drinks." },
  HEALTH_AND_WELLNESS: { icon: HeartPulse, description: "Physicals, athletic trainers, first aid and AEDs." },
  FACILITY_AND_OPERATIONS: { icon: Building2, description: "Field and gym rental, repairs, scoreboards and lighting." },
  GAME_DAY_OPERATIONS: { icon: Timer, description: "Referees, scorekeepers, security and event rentals." },
  MEDIA_AND_TECHNOLOGY: { icon: Video, description: "Live streams, team photos, highlights and analytics." },
  EDUCATION_AND_DEVELOPMENT: { icon: GraduationCap, description: "Clinics, certifications, tutoring and showcases." },
  PROGRAM_OPERATIONS: { icon: ClipboardList, description: "Insurance, background checks, software and printing." },
};

export const categoryLook = (code: string): { icon: LucideIcon; description: string } =>
  LOOKS[code] ?? { icon: HandHeart, description: "" };

// The status filter: "" = every status.
export const NEED_STATUS_FILTERS: { value: NeedStatus | ""; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "OPEN", label: "Open" },
  { value: "FUNDED", label: "Sponsored" },
  { value: "ENDED", label: "Ended, settling" },
  { value: "CLOSED", label: "Closed" },
  { value: "CANCELLED", label: "Cancelled" },
];

// A need's status pill: an open need with nothing raised yet is "Awaiting sponsor".
export function needStatusPill(need: Need): { label: string; color: string } {
  switch (need.status) {
    case "OPEN":
      return need.money.raisedCents > 0
        ? { label: "Open", color: "bg-[#8EA8FF]" }
        : { label: "Awaiting sponsor", color: "bg-[#FFC857]" };
    case "FUNDED":
      return { label: "Sponsored", color: "bg-success" };
    case "ENDED":
      return { label: "Ended, settling", color: "bg-[#F5B97A]" };
    case "CLOSED":
      return { label: "Closed", color: "bg-white/60" };
    case "CANCELLED":
      return { label: "Cancelled", color: "bg-[#FF9A9D]" };
  }
}

// A card's state: "Active" only when it works now (readyToSpend).
export function cardState(card: NeedCard): { label: string; color: string } {
  if (card.readyToSpend) return { label: "Active", color: "bg-success" };
  if (card.frozen) return { label: "Frozen", color: "bg-sky-300" };
  if (card.status === "PENDING" || card.status === "FAILED") return { label: "Being set up", color: "bg-[#FFC857]" };
  return { label: "Inactive", color: "bg-white/60" };
}

// Still being set up (Stripe Issuing isn't live yet, or set-up failed and is retried).
export const cardBeingSetUp = (card: NeedCard) => card.status === "PENDING" || card.status === "FAILED";

// "Nov 7 – Dec 13, 2026" from an event's calendar dates.
function eventDates(event: { startDate: string | null; endDate: string | null }) {
  const start = event.startDate ? formatShortDate(event.startDate) : "";
  const end = event.endDate ? formatShortDate(event.endDate) : "";
  return start && end && start !== end ? `${start} – ${end}` : start || end;
}

// An event in the form's dropdown: "Jax session #4 · Nov 7 – Dec 13, 2026 · Jacksonville, FL".
export const eventOptionLabel = (event: NeedEventOption) =>
  [event.name || "Unnamed event", eventDates(event), placeLabel(event.city, event.state)].filter(Boolean).join(" · ");

// A game: its title, else "vs <opponent>".
export const gameTitle = (game: { title: string | null; opponent: string | null }) =>
  game.title || (game.opponent ? `vs ${game.opponent}` : "Game");

// "Fri, Nov 14, 7:00 PM" in the viewer's time zone.
export const gameTime = (utcTime: string | null) =>
  utcTime
    ? new Date(utcTime).toLocaleString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Time to be set";

// Who a need is for: "Jax Elite 17U Boys · Spring Kickoff" (tournament), the team or "All teams" (school), or
// the game for an older school need.
export function forLabel(need: Pick<Need, "scope" | "team" | "event" | "game">): string {
  if (need.scope === "SCHOOL") return need.team?.name ?? "All teams";
  const target = need.event
    ? need.event.name || "Event"
    : need.game
      ? `${gameTitle(need.game)} · ${gameTime(need.game.utcTime)}`
      : "";
  return [need.team?.name ?? (need.event ? "Whole event" : ""), target].filter(Boolean).join(" · ");
}

// "Bus lines, Hotels, motels and resorts, Restaurants".
export const allowedLabel = (categories: { label: string }[]) => categories.map((c) => c.label).join(", ");

// "Ends Dec 13, 2026" in the viewer's time zone.
export const endsLabel = (need: Pick<Need, "endsAt" | "status">) =>
  `${need.status === "OPEN" || need.status === "FUNDED" ? "Ends" : "Ended"} ${formatInstantDate(need.endsAt)}`;

export const CONTRIBUTION_STATUS: Record<ContributionStatus, { label: string; color: string }> = {
  PAID: { label: "Paid", color: "text-success" },
  PROCESSING: { label: "Processing", color: "text-[#8EA8FF]" },
  PENDING: { label: "Payment started", color: "text-white/60" },
  FAILED: { label: "Failed", color: "text-error" },
};

export const BRAND_DISPLAY_LABEL: Record<BrandDisplay, string> = {
  LOGO_FULL_COLOR: "Logo · full color",
  LOGO_ONE_COLOR: "Logo · one color",
  NAME_ONLY: "Name only",
};
