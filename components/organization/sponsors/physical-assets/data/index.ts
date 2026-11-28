// Mock data for the Physical Assets tab until the physical asset artwork API exists: which sponsor bought each
// physical asset, the print artwork they uploaded, and where it is between bought and installed.

// awaiting: bought, no artwork yet. review: uploaded, waiting on the organisation. changes: the organisation
// asked for a new upload. approved: going to print. installed: up at the venue.
export type ArtworkStatus = "awaiting" | "review" | "changes" | "approved" | "installed";

export interface Brand {
  bg: string;
  fg: string;
  // The brand name as the artwork shows it.
  wordmark: string;
  tagline: string;
}

export interface ArtworkCheck {
  ok: boolean;
  text: string;
}

export interface SoldAsset {
  id: string;
  // The inventory type it is (an `INVENTORY` name).
  type: string;
  title: string;
  spec: string;
  // Width ÷ height of the printed piece, for the artwork preview.
  ratio: number;
  sponsor: string;
  pkg: string;
  bought: string;
  event: string;
  status: ArtworkStatus;
  file?: string;
  meta?: string;
  uploaded?: string;
  due?: string;
  // When the organisation last reminded the sponsor ("today").
  reminded?: string;
  installed?: string;
  // What the organisation asked the sponsor to fix.
  note?: string;
  checks?: ArtworkCheck[];
}

export interface InventoryType {
  name: string;
  size: string;
}

export const BRANDS: Record<string, Brand> = {
  Adidas: { bg: "#000000", fg: "#ffffff", wordmark: "adidas", tagline: "Official partner of North Florida Hoop Group" },
  Subway: { bg: "#008c15", fg: "#ffc600", wordmark: "SUBWAY", tagline: "Eat Fresh at the Fall Classic" },
  "River City Smokehouse": { bg: "#7c2d12", fg: "#fde68a", wordmark: "RIVER CITY SMOKEHOUSE", tagline: "" },
  "Duval Sports Outfitters": { bg: "#0f172a", fg: "#38bdf8", wordmark: "DUVAL SPORTS OUTFITTERS", tagline: "Gear up at Duval Sports" },
  "First Coast Community Credit Union": { bg: "#1e3a8a", fg: "#ffffff", wordmark: "FIRST COAST CCU", tagline: "Banking for our community" },
};

// The organisation's physical assets, in the order the table lists them.
export const INVENTORY: InventoryType[] = [
  { name: "Physical Booth", size: "10 ft × 10 ft" },
  { name: "Event Banners", size: "10 ft × 4 ft" },
  { name: "Sideline Banners", size: "8 ft × 3 ft" },
  { name: "Court-Side Branding", size: "10 ft × 3 ft" },
  { name: "Backdrop / Step-and-Repeat Wall", size: "8 ft × 8 ft" },
  { name: "Sponsor Tent", size: "10 ft × 10 ft" },
  { name: "Branded Table Covers", size: "6 ft fitted" },
  { name: "Pop-Up Displays", size: "33 in × 81 in" },
];

const checks = (...items: [boolean, string][]): ArtworkCheck[] => items.map(([ok, text]) => ({ ok, text }));

export const SOLD_ASSETS: SoldAsset[] = [
  {
    id: "a1", type: "Sideline Banners", title: "Court 1 sideline banner", spec: "8 ft × 3 ft", ratio: 8 / 3,
    sponsor: "Adidas", pkg: "Presenting / Category Partner", bought: "Oct 9, 2026", event: "Jacksonville Fall Classic",
    file: "adidas-court1-sideline-8x3.pdf", meta: "PDF · 4.2 MB · 7200 × 2700 px", uploaded: "Oct 12, 2026", status: "approved",
    checks: checks([true, "Size matches 8 × 3 ft"], [true, "300 dpi at print size"], [true, "2-inch safe margin kept"]),
  },
  {
    id: "a2", type: "Sponsor Tent", title: "Fan zone sponsor tent", spec: "10 ft × 10 ft canopy", ratio: 2,
    sponsor: "Subway", pkg: "Community Partner", bought: "Oct 28, 2026", event: "Season",
    file: "subway-tent-canopy.png", meta: "PNG · 1.1 MB · 1800 × 900 px", uploaded: "Nov 2, 2026", status: "review",
    checks: checks([true, "Panels match the 10 × 10 ft canopy template"], [false, "72 dpi at print size, 150 dpi recommended"], [true, "Readable at a distance"]),
  },
  {
    id: "a3", type: "Physical Booth", title: "Concourse booth", spec: "10 ft × 10 ft booth", ratio: 1.6,
    sponsor: "River City Smokehouse", pkg: "Court Sponsor", bought: "Nov 4, 2026", event: "Season", due: "Nov 15, 2026", status: "awaiting",
  },
  {
    id: "a4", type: "Court-Side Branding", title: "Court 2 court-side panel", spec: "10 ft × 3 ft", ratio: 3.3,
    sponsor: "Duval Sports Outfitters", pkg: "Court Sponsor", bought: "Sep 30, 2026", event: "Jacksonville Fall Classic",
    file: "duval-courtside-10x3.ai", meta: "AI · 2.8 MB · vector", uploaded: "Oct 3, 2026", status: "installed", installed: "Nov 7, 2026",
    checks: checks([true, "Vector file, prints at any size"], [true, "Size matches 10 × 3 ft"], [true, "Colors match brand guide"]),
  },
  {
    id: "a5", type: "Event Banners", title: "Main entrance banner", spec: "10 ft × 4 ft", ratio: 2.5,
    sponsor: "First Coast Community Credit Union", pkg: "Title Sponsor", bought: "Oct 20, 2026", event: "Holiday Hoops Showcase",
    file: "fccu-entrance-banner-v1.pdf", meta: "PDF · 3.6 MB · 9000 × 3600 px", uploaded: "Oct 25, 2026", status: "changes",
    note: "Logo is too close to the edge. Keep a 2-inch margin so it isn’t cut off when we hem the banner.",
    checks: checks([true, "Size matches 10 × 4 ft"], [true, "300 dpi at print size"], [false, "Logo sits inside the 2-inch hem area"]),
  },
  {
    id: "a6", type: "Court-Side Branding", title: "Court 1 court-side panel", spec: "10 ft × 3 ft", ratio: 3.3,
    sponsor: "Adidas", pkg: "Presenting / Category Partner", bought: "Oct 9, 2026", event: "Jacksonville Fall Classic", due: "Nov 14, 2026", status: "awaiting",
  },
  {
    id: "a7", type: "Branded Table Covers", title: "Check-in table cover", spec: "6 ft fitted cover", ratio: 2,
    sponsor: "Adidas", pkg: "Presenting / Category Partner", bought: "Oct 9, 2026", event: "Season",
    file: "adidas-table-cover-6ft.svg", meta: "SVG · 84 KB · vector", uploaded: "Oct 15, 2026", status: "installed", installed: "Oct 30, 2026",
    checks: checks([true, "Vector file"], [true, "Fits the 6 ft front panel"], [true, "Colors match brand guide"]),
  },
  {
    id: "a8", type: "Event Banners", title: "Concourse food court banner", spec: "10 ft × 4 ft", ratio: 2,
    sponsor: "Subway", pkg: "Community Partner", bought: "Oct 28, 2026", event: "Holiday Hoops Showcase",
    file: "subway-concourse-10x4.pdf", meta: "PDF · 3.4 MB · 9000 × 3600 px", uploaded: "Nov 1, 2026", status: "approved",
    checks: checks([true, "Size matches 10 × 4 ft"], [true, "300 dpi at print size"], [true, "2-inch safe margin kept"]),
  },
  {
    id: "a9", type: "Backdrop / Step-and-Repeat Wall", title: "Awards step-and-repeat wall", spec: "8 ft × 8 ft", ratio: 1,
    sponsor: "First Coast Community Credit Union", pkg: "Title Sponsor", bought: "Oct 20, 2026", event: "Holiday Hoops Showcase",
    file: "fccu-step-repeat-8x8.pdf", meta: "PDF · 6.4 MB · 7200 × 7200 px", uploaded: "Nov 6, 2026", status: "review",
    checks: checks([true, "Size matches 8 × 8 ft"], [true, "300 dpi at print size"], [true, "Logo repeat pattern is even"]),
  },
];

// Each status's label and pill colours (background, text).
export const ARTWORK_STATUS: Record<ArtworkStatus, { label: string; pill: string; text: string }> = {
  awaiting: { label: "Awaiting artwork", pill: "bg-zinc-800", text: "text-zinc-400" },
  review: { label: "Needs your review", pill: "bg-yellow-950", text: "text-amber-300" },
  changes: { label: "Changes requested", pill: "bg-orange-950", text: "text-orange-300" },
  approved: { label: "Approved", pill: "bg-blue-950", text: "text-blue-200" },
  installed: { label: "Installed", pill: "bg-green-950", text: "text-green-300" },
};

export const PROGRESS_STEPS = ["Bought", "Artwork uploaded", "Approved", "Installed"] as const;

const STEP_OF: Record<ArtworkStatus, number> = { awaiting: 0, review: 1, changes: 1, approved: 2, installed: 3 };

// The last progress step reached: a change request sits on "Artwork uploaded".
export const stepIndex = (status: ArtworkStatus) => STEP_OF[status];

// "River City Smokehouse" → "RCS".
export const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();

// "Oct 12, 2026" → "Oct 12".
export const shortDate = (date: string | undefined) => (date ?? "").replace(/, \d{4}$/, "");

// Today as the mock dates are written, e.g. "Nov 28, 2026".
export const today = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
