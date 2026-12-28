// Mock data for the Physical Assets tab (Figma 16.3–16.4e) until the physical asset artwork API exists: which
// sponsor bought each physical asset, the print artwork they uploaded, and where it is between bought and installed.

// awaiting: bought, no artwork yet. review: uploaded, waiting on the organisation. changes: the organisation
// asked for a new upload. approved: going to print. installed: up at the venue.
export type ArtworkStatus = "awaiting" | "review" | "changes" | "approved" | "installed";

export interface Sponsor {
  name: string;
  // Figma's sample logo: the whole 72×40 tile.
  logo: string;
  // The brand colour the sample artwork is drawn in.
  color: string;
  // The thumbnail's short label, e.g. "Bayou".
  short: string;
}

export interface ArtworkCheck {
  ok: boolean;
  text: string;
}

export interface Upload {
  file: string;
  // E.g. "PNG · 1.1 MB · 1800 × 900 px".
  meta: string;
  uploaded: string;
  checks: ArtworkCheck[];
}

export interface PhysicalAsset {
  id: string;
  name: string;
  // The physical asset type (an Inventory name) and its size.
  type: string;
  size: string;
  // Nobody has bought it yet when there is no sponsor.
  sponsor?: Sponsor;
  // The package it came with; a physical asset bought on its own has none.
  pkg?: string;
  bought?: string;
  runsDuring?: string;
  status?: ArtworkStatus;
  upload?: Upload;
  due?: string;
  installed?: string;
  // What the organisation asked the sponsor to fix.
  note?: string;
}

const SPONSORS = {
  bayou: { name: "Bayou Subs", logo: "/images/sponsors/bayou-subs.svg", color: "#65c162", short: "Bayou" },
  harbor: { name: "Harbor Point Credit Union", logo: "/images/sponsors/harbor-point-credit-union.svg", color: "#3b84c9", short: "Harbor" },
  smokyOak: { name: "Smoky Oak BBQ", logo: "/images/sponsors/smoky-oak-bbq.svg", color: "#ed9426", short: "Smoky Oak" },
  northline: { name: "Northline Athletics", logo: "/images/sponsors/northline-athletics.svg", color: "#0b1c2d", short: "Northline" },
  riverbend: { name: "Riverbend Outfitters", logo: "/images/sponsors/riverbend-outfitters.svg", color: "#8e51ff", short: "Riverbend" },
} satisfies Record<string, Sponsor>;

const checks = (...items: [boolean, string][]): ArtworkCheck[] => items.map(([ok, text]) => ({ ok, text }));

// In the order the table lists them.
export const PHYSICAL_ASSETS: PhysicalAsset[] = [
  {
    id: "a1", name: "Fan Zone Sponsor Tent", type: "Sponsor Tent", size: "10 ft × 10 ft", sponsor: SPONSORS.bayou,
    pkg: "Community Partner", bought: "Oct 28, 2026", runsDuring: "Season", status: "review",
    upload: {
      file: "bayou-tent-canopy.png", meta: "PNG · 1.1 MB · 1800 × 900 px", uploaded: "Nov 2, 2026",
      checks: checks([true, "Panels match the 10 × 10 ft canopy template"], [false, "72 dpi at print size, 150 dpi recommended"], [true, "Readable at a distance"]),
    },
  },
  {
    id: "a2", name: "Awards Step-and-Repeat Wall", type: "Backdrop", size: "8 ft × 8 ft", sponsor: SPONSORS.harbor,
    pkg: "Fan Engagement Partner", bought: "Oct 20, 2026", runsDuring: "Holiday Hoops Showcase", status: "review",
    upload: {
      file: "harbor-step-repeat-8x8.pdf", meta: "PDF · 6.4 MB · 7200 × 7200 px", uploaded: "Nov 6, 2026",
      checks: checks([true, "Size matches 8 × 8 ft"], [true, "300 dpi at print size"], [true, "Logo repeat pattern is even"]),
    },
  },
  {
    id: "a3", name: "Main Entrance Banner", type: "Event Banners", size: "10 ft × 4 ft", sponsor: SPONSORS.harbor,
    pkg: "Fan Engagement Partner", bought: "Oct 20, 2026", runsDuring: "Holiday Hoops Showcase", status: "changes",
    upload: {
      file: "harbor-entrance-v1.pdf", meta: "PDF · 3.6 MB · 9000 × 3600 px", uploaded: "Oct 25, 2026",
      checks: checks([true, "Size matches 10 × 4 ft"], [true, "300 dpi at print size"], [false, "Logo sits inside the 2-inch hem area"]),
    },
    note: "Logo is too close to the edge. Keep a 2-inch margin so it isn’t cut off when we hem the banner.",
  },
  {
    id: "a4", name: "Concourse Booth", type: "Physical Booth", size: "10 ft × 10 ft", sponsor: SPONSORS.smokyOak,
    bought: "Nov 4, 2026", runsDuring: "Season", status: "awaiting", due: "Nov 15, 2026",
  },
  {
    id: "a5", name: "Court 1 Court-Side Panel", type: "Court-Side Branding", size: "10 ft × 3 ft", sponsor: SPONSORS.northline,
    pkg: "Presenting / Category Partner", bought: "Oct 9, 2026", runsDuring: "Jacksonville Fall Classic", status: "awaiting", due: "Nov 14, 2026",
  },
  {
    id: "a6", name: "Court 1 Sideline Banner", type: "Sideline Banners", size: "8 ft × 3 ft", sponsor: SPONSORS.northline,
    pkg: "Presenting / Category Partner", bought: "Oct 9, 2026", runsDuring: "Jacksonville Fall Classic", status: "approved",
    upload: {
      file: "northline-court1-8x3.pdf", meta: "PDF · 4.2 MB · 7200 × 2700 px", uploaded: "Oct 12, 2026",
      checks: checks([true, "Size matches 8 × 3 ft"], [true, "300 dpi at print size"], [true, "2-inch safe margin kept"]),
    },
  },
  {
    id: "a7", name: "Food Court Banner", type: "Event Banners", size: "10 ft × 4 ft", sponsor: SPONSORS.bayou,
    pkg: "Community Partner", bought: "Oct 28, 2026", runsDuring: "Holiday Hoops Showcase", status: "approved",
    upload: {
      file: "bayou-concourse-10x4.pdf", meta: "PDF · 3.4 MB · 9000 × 3600 px", uploaded: "Nov 1, 2026",
      checks: checks([true, "Size matches 10 × 4 ft"], [true, "300 dpi at print size"], [true, "2-inch safe margin kept"]),
    },
  },
  {
    id: "a8", name: "Court 2 Court-Side Panel", type: "Court-Side Branding", size: "10 ft × 3 ft", sponsor: SPONSORS.riverbend,
    pkg: "Community Partner", bought: "Sep 30, 2026", runsDuring: "Jacksonville Fall Classic", status: "installed", installed: "Nov 7, 2026",
    upload: {
      file: "riverbend-courtside-10x3.ai", meta: "AI · 2.8 MB · vector", uploaded: "Oct 3, 2026",
      checks: checks([true, "Vector file, prints at any size"], [true, "Size matches 10 × 3 ft"], [true, "Colors match brand guide"]),
    },
  },
  {
    id: "a9", name: "Check-In Table Cover", type: "Branded Table Covers", size: "6 ft fitted", sponsor: SPONSORS.northline,
    pkg: "Presenting / Category Partner", bought: "Oct 9, 2026", runsDuring: "Season", status: "installed", installed: "Oct 30, 2026",
    upload: {
      file: "northline-table-cover-6ft.svg", meta: "SVG · 84 KB · vector", uploaded: "Oct 15, 2026",
      checks: checks([true, "Vector file"], [true, "Fits the 6 ft front panel"], [true, "Colors match brand guide"]),
    },
  },
  { id: "a10", name: "Pop-Up Displays", type: "", size: "33 in × 81 in" },
];

// Each status's chip: label, fill and text colour (Figma "Chip · …").
export const ARTWORK_STATUS: Record<ArtworkStatus, { label: string; fill: string; text?: string }> = {
  review: { label: "Needs Your Review", fill: "bg-[#ed9426]" },
  changes: { label: "Changes Requested", fill: "bg-[#ff5257]" },
  awaiting: { label: "Awaiting Artwork", fill: "bg-[#ffffff1f]", text: "text-white/70" },
  approved: { label: "Approved", fill: "bg-[#4f80ff]", text: "text-white" },
  installed: { label: "Installed", fill: "bg-success" },
};

export const PROGRESS_STEPS = ["Bought", "Artwork uploaded", "Approved", "Installed"] as const;

// How many progress steps are done: a change request stays on "Artwork uploaded".
const STEPS_DONE: Record<ArtworkStatus, number> = { awaiting: 1, review: 2, changes: 2, approved: 3, installed: 4 };
export const stepsDone = (status: ArtworkStatus) => STEPS_DONE[status];

// "Sponsor Tent · 10 ft × 10 ft"; an asset with no type shows only its size.
export const typeAndSize = (a: PhysicalAsset) => [a.type, a.size].filter(Boolean).join(" · ");

// "Oct 12, 2026" → "Oct 12".
export const shortDate = (date: string | undefined) => (date ?? "").replace(/, \d{4}$/, "");

// Today as the mock dates are written, e.g. "Nov 28, 2026".
export const today = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
