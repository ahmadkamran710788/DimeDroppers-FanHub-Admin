import type { RecognitionTemplate } from "@/components/organization/recognition/recognitions-data";

// The award badges offered in Details, in the fan app's order.
export const SHOUTOUT_TEMPLATES: RecognitionTemplate[] = [
  "Hustle",
  "Teamwork",
  "Character",
  "Fan Love",
  "Game Changer",
  "Player of the Game",
  "Athlete of the Month",
  "Rising Star",
  "Leadership",
  "Thank You",
];

export const MESSAGE_MAX = 300;

// A hex colour (#RRGGBB) the admin typed or picked.
export const HEX_COLOR = /^#[0-9a-f]{6}$/i;

// The card background of a colour: a preset's gradient as is, a hex turned into the same kind of gradient.
export const cardBackground = (color: string) =>
  HEX_COLOR.test(color) ? `linear-gradient(160deg,${color},color-mix(in srgb,${color} 55%,black))` : color;

// The hex sent to the API for a colour: a hex as is, a preset by its first (lightest) stop; "" for the template's.
export const cardHexOf = (color: string) => (HEX_COLOR.test(color) ? color : (color.match(/#[0-9a-f]{6}/i)?.[0] ?? "")).toUpperCase();

// The card colour a new recognition starts with (Figma 14.3c's selected swatch).
export const DEFAULT_CARD_HEX = "#2563EB";

// Figma 14.3c's card colour swatches: each colour into its darker shade, top to bottom (its duplicate teal left out).
export const CARD_SWATCHES: { name: string; hex: string; to: string }[] = [
  { name: "Teal", hex: "#0F766E", to: "#134E4A" },
  { name: "Blue", hex: "#2563EB", to: "#1E3A8A" },
  { name: "Purple", hex: "#7C3AED", to: "#4C1D95" },
  { name: "Red", hex: "#DC2626", to: "#7F1D1D" },
  { name: "Orange", hex: "#EA580C", to: "#7C2D12" },
  { name: "Gold", hex: "#CA8A04", to: "#713F12" },
  { name: "Green", hex: "#16A34A", to: "#14532D" },
  { name: "Pink", hex: "#DB2777", to: "#831843" },
  { name: "Slate", hex: "#475569", to: "#0F172A" },
];
