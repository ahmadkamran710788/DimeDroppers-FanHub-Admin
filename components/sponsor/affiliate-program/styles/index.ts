import { cn } from "@/utils/cn";
import { CARD, FIELD, OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/components/sponsor/styles";

// Class names shared by the Affiliate Program screens (sponsor and organisation side; both are dark).

// A section card.
export const PANEL = cn(CARD, "rounded-[14px] p-4 sm:p-6 flex flex-col gap-4");

// A card title ("BUSINESS DETAILS").
export const PANEL_TITLE = "font-display font-black uppercase text-[22px] lg:text-[26px] leading-tight";

// Fields and dropdowns on those cards.
export const INPUT = cn(FIELD, "h-12 px-[14px] text-base placeholder:text-[#8a8a8a]");
// A dollar amount: INPUT's padding would cover the "$" the Input draws on the left, so the text starts after it.
export const MONEY_INPUT = cn(INPUT, "pl-10");
export const SELECT = cn(FIELD, "h-12 px-[14px] text-base");
export const TEXTAREA = cn(FIELD, "px-[14px] py-3 text-base placeholder:text-[#8a8a8a]");
export const LABEL = "text-[13px] font-semibold tracking-[1px] uppercase text-[#c4c4c4]";

// 44px buttons: the main action, a secondary one, a destructive one.
const BUTTON = "h-11 px-5 rounded-[10px] text-[15px] whitespace-nowrap";
export const ACTION_PRIMARY = cn(PRIMARY_BUTTON, BUTTON);
export const ACTION_OUTLINE = cn(OUTLINE_BUTTON, BUTTON, "font-semibold");
export const ACTION_DANGER = cn(OUTLINE_BUTTON, BUTTON, "font-semibold border-[#5a2a2a] text-[#ff9a9a]");
// 36px row buttons (Approve, Remove, Download).
const SMALL = "h-9 min-w-0 px-3 rounded-[8px] text-[13px] whitespace-nowrap backdrop-blur-none";
export const SMALL_PRIMARY = cn(SMALL, "bg-[#1d3a1e] border border-[#2f5d31] text-[#c8f0c9] font-bold");
export const SMALL_OUTLINE = cn(SMALL, "bg-transparent border border-[#3a3a3a] text-white font-semibold");
export const SMALL_DANGER = cn(SMALL, "bg-transparent border border-[#5a2a2a] text-[#ff9a9a] font-semibold");

// A dark popup (Modal is white by default).
export const DARK_MODAL = cn(CARD, "max-w-[min(640px,calc(100vw-2rem))] max-h-[88vh] items-stretch gap-5 text-white");

// A muted empty line inside a card.
export const EMPTY = "p-5 text-center text-[15px] text-[#bdbdbd] border border-dashed border-[#2a2a2a] rounded-[12px]";

// Status badges: a tone's colors.
export const TONES = {
  green: "bg-[#1d3a1e] text-[#a3e3a5]",
  amber: "bg-[#3d2a12] text-[#ffc999]",
  red: "bg-[#3a1a1a] text-[#ff9a9a]",
  violet: "bg-[#2a2148] text-[#d9ccff]",
  blue: "bg-[#16263f] text-[#9fc3ff]",
  grey: "bg-[#262626] text-[#bdbdbd]",
} as const;
export type Tone = keyof typeof TONES;
