import { US_STATE_OPTIONS } from "@/components/organization/org-form/form";
import { coordinateText } from "@/utils/helper";
import type {
  SponsorFetchArea,
  SponsorLocation,
  SponsorLocationFetchStatus,
  StartLocationFetchBody,
} from "@/utils/types/sponsor-profile";

// Sponsor Profile: GET /fanhub/sponsor-profile, reloaded while a location fetch runs.

// A location fetch takes about 10–20 s for a few areas (longer for big states); the profile is reloaded every
// 5 s meanwhile, for 5 minutes at most (then the list is shown as it is).
export const POLL_MS = 5_000;
export const POLL_LIMIT_MS = 5 * 60_000;

export const isLookupActive = (status: SponsorLocationFetchStatus | null | undefined) =>
  status === "PENDING" || status === "RUNNING" || status === "SAVING";

// The steps a location fetch goes through, as its progress shows them, and how far along the bar each one is.
// Done is reached when it completes. The labels don't name the map service the search uses.
export const FETCH_STEPS: { status: SponsorLocationFetchStatus; label: string; percent: number }[] = [
  { status: "PENDING", label: "Getting ready", percent: 10 },
  { status: "RUNNING", label: "Searching for stores", percent: 40 },
  { status: "SAVING", label: "Saving", percent: 75 },
  { status: "COMPLETED", label: "Done", percent: 100 },
];

// A fetch's areas as the body of a new one, so Try again searches the same states, cities and ZIP codes.
export const retryBody = (areas: SponsorFetchArea[]): StartLocationFetchBody => {
  const states = areas.filter((a) => a.kind === "STATE").map((a) => a.state);
  const cities = areas.flatMap((a) => (a.kind === "CITY" && a.city ? [{ city: a.city, state: a.state }] : []));
  const zipCodes = areas.flatMap((a) => (a.kind === "ZIP" && a.zipCode ? [a.zipCode] : []));
  return {
    ...(states.length > 0 && { states }),
    ...(cities.length > 0 && { cities }),
    ...(zipCodes.length > 0 && { zipCodes }),
  };
};

// A national brand can have hundreds of locations: they're shown this many a page, as on My Sponsorships (also
// each area of a fetch's results).
export const PAGE_SIZE = 10;

// The most states / cities / ZIP codes one fetch takes (cities counted across all the picker's state rows).
export const MAX_FETCH_STATES = 60;
export const MAX_FETCH_CITIES = 500;
export const MAX_FETCH_ZIPS = 500;

// A US ZIP code as the fetch takes it: 5 digits, or ZIP+4 (cut to 5 by the API).
export const ZIP_CODE = /^\d{5}(-\d{4})?$/;

// "Nov 2, 4:05 PM": when a fetch ran, in the fetch history.
export const fetchTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

// The logo's file, without the signature: the link is signed again on every GET while the file is the same.
export const logoPath = (url: string | null | undefined) => url?.split("?")[0] ?? null;

export interface ProfileLogo {
  name: string;
  // Format, and the size of a newly picked file, e.g. "SVG · 24 KB".
  spec: string;
  // The signed link, or an object URL of a newly picked file.
  url: string;
}

// The saved logo's format from its file name: a PNG ends in ".png", an SVG in ".svg+xml" (its type's subtype,
// URL-encoded in the link as "%2B").
const logoFormat = (url: string) => {
  const extension = (logoPath(url) ?? "").replace(/%2B/gi, "+").split(".").pop()?.toLowerCase() ?? "";
  return extension.startsWith("svg") ? "SVG" : extension.toUpperCase();
};

// The saved logo, as the logo row shows it.
export const savedLogo = (url: string): ProfileLogo => ({
  name: "Your logo",
  spec: logoFormat(url),
  url,
});

// The location form's fields, all text ("" = not given).
export interface LocationFields {
  name: string;
  street: string;
  city: string;
  // Two-letter code, e.g. "WI".
  state: string;
  zip: string;
  // The pin, e.g. "45.669817" and "-122.663238"; both or neither.
  latitude: string;
  longitude: string;
}

export const EMPTY_LOCATION: LocationFields = {
  name: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  latitude: "",
  longitude: "",
};

export const locationFields = (l: SponsorLocation): LocationFields => ({
  name: l.name ?? "",
  street: l.address ?? "",
  city: l.city ?? "",
  state: l.state ?? "",
  zip: l.zipCode ?? "",
  latitude: coordinateText(l.latitude),
  longitude: coordinateText(l.longitude),
});

// The locations API's field names → the form's, to put an error under the right field.
export const LOCATION_FIELDS: Record<string, keyof LocationFields> = {
  name: "name",
  address: "street",
  city: "city",
  state: "state",
  zipCode: "zip",
  latitude: "latitude",
  longitude: "longitude",
};

// "900 E 11th St, Austin, TX, 78702" from the parts that are set; "" for a location that is only a pin.
export const formatAddress = (l: Pick<SponsorLocation, "address" | "city" | "state" | "zipCode">) =>
  [l.address, l.city, l.state, l.zipCode].filter(Boolean).join(", ");

// What a location is called: its name, else its address, else its pin.
export const locationLabel = (location: SponsorLocation) =>
  location.name ||
  formatAddress(location) ||
  (location.latitude !== null && location.longitude !== null
    ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
    : "Location");

// The State dropdown's options.
export const STATE_OPTIONS = US_STATE_OPTIONS;

// "North Carolina" for "NC"; the code itself when it isn't a US state.
export const stateName = (code: string) => STATE_OPTIONS.find((o) => o.value === code)?.label ?? code;

// A state as a two-letter code ("NC", or "North Carolina" written out); null when it isn't a US state.
export function stateCode(state: string | null): string | null {
  if (!state) return null;
  const text = state.trim().toUpperCase();
  return STATE_OPTIONS.find((o) => o.value === text || o.label.toUpperCase() === text)?.value ?? null;
}

// The Sponsor locations state tabs: every location, one state's, or the ones not in a US state. Lowercase, so they
// can't clash with a state's code.
export const ALL_STATES = "all";
export const OTHER_STATES = "other";

// The tab a location is listed under: its state's code, or Other.
export const locationStateKey = (location: SponsorLocation) => stateCode(location.state) ?? OTHER_STATES;

export interface StateTabs {
  // All first, then the states A–Z by name, then Other (when some location isn't in a US state).
  keys: string[];
  labels: Record<string, string>;
  counts: Record<string, number>;
}

// The state tabs of a list of locations, with how many are in each. Every location comes with the profile (the API
// has no state filter), so they're counted here.
export function stateTabs(locations: SponsorLocation[]): StateTabs {
  const counts: Record<string, number> = { [ALL_STATES]: locations.length };
  for (const location of locations) {
    const key = locationStateKey(location);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  const states = Object.keys(counts)
    .filter((key) => key !== ALL_STATES && key !== OTHER_STATES)
    .sort((a, b) => stateName(a).localeCompare(stateName(b)));
  const keys = [ALL_STATES, ...states, ...(counts[OTHER_STATES] ? [OTHER_STATES] : [])];
  const labels = Object.fromEntries(
    keys.map((key) => [key, key === ALL_STATES ? "All" : key === OTHER_STATES ? "Other" : stateName(key)])
  );
  return { keys, labels, counts };
}
