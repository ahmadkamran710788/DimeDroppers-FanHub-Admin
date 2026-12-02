import { routes } from "@/utils/routes";

// What the claimer picks on the first step. Each kind has its own search; the submit sends the matching
// `type`. Both flows share the row shape (ClaimEntity) and the email step.
// Integration spec: docs/FANHUB_CLAIM_YOUR_HUB_WEBSITE.md.
export type ClaimKind = "organization" | "district";

// One row shown in a claim list — an organization or a district.
export interface ClaimEntity {
  id: string;
  name: string;
  // Display location, e.g. "Pleasanton, CA" (orgs) or the state (districts).
  location: string;
  logoUrl?: string;
  // Organization-only: true when the org already has an account. Shown as taken; its claim is blocked.
  isClaimed?: boolean;
  // District-only extras, shown read-only on the email step.
  schoolCount?: number;
  // The 7-digit national district number (display only).
  districtNumber?: string;
}

// Kept as aliases so existing imports still resolve; a district row is the same shape.
export type ClaimOrganization = ClaimEntity;
export type ClaimDistrict = ClaimEntity;

// A title option for the dropdown: show `label`, submit `code`.
export interface ClaimTitle {
  code: string;
  label: string;
}

// The envelope every FanHub answer uses; the useful part is always `data` (an array).
interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T[];
}

// Title-cases an ALL-CAPS name for display ("DUVAL" → "Duval"); district names arrive in capitals.
const toTitleCase = (value: string): string =>
  value.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

// --- Organizations (schools) -----------------------------------------------------------------------------

// The relevant fields of a `school-claims/organizations` result item (data[0].items[]). The API returns
// more; only what the claim list needs is typed here.
interface OrganizationItem {
  id: string;
  name?: string | null;
  city?: string | null;
  state?: string | null;
  logoUrl?: string | null;
  isClaimed?: boolean;
}

// "City, ST" when both are present, otherwise whichever one is.
const toLocation = (item: OrganizationItem): string =>
  [item.city, item.state].filter(Boolean).join(", ");

// Maps an organization API item to a claim row. Shared by the organization search (1a) and the
// organizations-in-a-district list (1c), which return the same item shape.
const toOrganization = (item: OrganizationItem): ClaimOrganization => ({
  id: item.id,
  name: item.name || "Unnamed organization",
  location: toLocation(item),
  logoUrl: item.logoUrl ?? undefined,
  isClaimed: item.isClaimed ?? false,
});

// Per-session caches by normalized query, so re-typing or backspacing to an already-searched query is
// instant (no network round-trip). The lists barely change within a claim session.
const orgCache = new Map<string, ClaimOrganization[]>();
const districtCache = new Map<string, ClaimDistrict[]>();

/**
 * Searches organizations for the public claim page. Posts to our own same-origin route, which attaches the
 * secret x-fanhub-key and forwards to the dedicated claim organizations endpoint — a plain `fetch`, not
 * `apiCall`, so this session-less public page is never signed out on a 401. The endpoint returns only
 * claimable organizations (no tournament events) and each one's `isClaimed`, so no client-side filtering is
 * needed. Throws on failure; the caller shows the error state. Pass an AbortSignal so a superseded
 * keystroke's request can be cancelled.
 */
export async function searchOrganizations(search: string, signal?: AbortSignal): Promise<ClaimOrganization[]> {
  const key = search.trim().toLowerCase();
  const cached = orgCache.get(key);
  if (cached) return cached;

  const res = await fetch(routes.api.proxyFanhubClaimOrganizations, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ search }),
    cache: "no-store",
    signal,
  });
  if (!res.ok) throw new Error(`Organization search failed (${res.status}).`);

  const json = (await res.json()) as ApiEnvelope<{ items?: OrganizationItem[] }>;
  const organizations = (json?.data?.[0]?.items ?? []).map(toOrganization);

  orgCache.set(key, organizations);
  return organizations;
}

// --- Districts -------------------------------------------------------------------------------------------

// A `fanhub/school-claims/districts` result item (data[0].items[]).
interface DistrictItem {
  id: string;
  districtId?: string;
  name?: string;
  state?: string | null;
  schoolCount?: number;
}

/**
 * Searches districts for the public claim page. GETs our same-origin proxy (which attaches x-fanhub-key and
 * forwards to the backend). Mirrors searchOrganizations: same (query + AbortSignal) signature so the shared
 * EntityStep uses either interchangeably. Names arrive in capitals, so they're title-cased for display.
 */
export async function searchDistricts(search: string, signal?: AbortSignal): Promise<ClaimDistrict[]> {
  const key = search.trim().toLowerCase();
  const cached = districtCache.get(key);
  if (cached) return cached;

  const params = new URLSearchParams({ search, page: "1", limit: "50" });
  const res = await fetch(`${routes.api.proxyFanhubClaimDistricts}?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
    signal,
  });
  if (!res.ok) throw new Error(`District search failed (${res.status}).`);

  const json = (await res.json()) as ApiEnvelope<{ items?: DistrictItem[] }>;
  const items = json?.data?.[0]?.items ?? [];
  const districts = items.map((item) => ({
    id: item.id,
    name: item.name ? toTitleCase(item.name) : "Unnamed district",
    location: item.state ?? "",
    schoolCount: item.schoolCount,
    districtNumber: item.districtId,
  }));

  districtCache.set(key, districts);
  return districts;
}

/**
 * Lists the organizations (schools) inside one district (read-only context on the email step). GETs our
 * same-origin proxy, which attaches x-fanhub-key and forwards to the backend. Returns the same row shape as
 * the organization search (with `isClaimed`). Throws on failure; the caller shows an error.
 */
export async function getDistrictOrganizations(districtId: string, signal?: AbortSignal): Promise<ClaimOrganization[]> {
  const res = await fetch(`${routes.api.proxyFanhubClaimDistrictOrganizations(districtId)}?limit=100`, {
    method: "GET",
    cache: "no-store",
    signal,
  });
  if (!res.ok) throw new Error(`Loading district organizations failed (${res.status}).`);

  const json = (await res.json()) as ApiEnvelope<{ items?: OrganizationItem[] }>;
  return (json?.data?.[0]?.items ?? []).map(toOrganization);
}

// --- Titles ----------------------------------------------------------------------------------------------

// The title list is the same for every claim and rarely changes, so cache it for the session.
let titlesCache: ClaimTitle[] | null = null;

/**
 * Loads the Title dropdown options from the API (so a backend change reaches the site without a release).
 * The same list serves organization and district claims. Throws on failure; the caller shows an error.
 */
export async function getTitles(signal?: AbortSignal): Promise<ClaimTitle[]> {
  if (titlesCache) return titlesCache;

  const res = await fetch(routes.api.proxyFanhubClaimTitles, { method: "GET", cache: "no-store", signal });
  if (!res.ok) throw new Error(`Loading titles failed (${res.status}).`);

  const json = (await res.json()) as ApiEnvelope<ClaimTitle>;
  const titles = (json?.data ?? []).filter((t): t is ClaimTitle => Boolean(t?.code && t?.label));

  titlesCache = titles;
  return titles;
}

// --- Claim submission ------------------------------------------------------------------------------------

export interface ClaimSubmission {
  kind: ClaimKind;
  // The chosen entity's id — sent as `schoolId` (organization) or `districtId` (district).
  entityId: string;
  // A title `code` from getTitles.
  title: string;
  email: string;
}

export interface ClaimResponse {
  // True only on 201 with success — the one case that opens the confirmation screen.
  ok: boolean;
  status: number;
  // The backend's message, shown to the visitor when ok is false.
  message: string;
}

/**
 * Submits the claim to the single `fanhub/school-claims` endpoint (through our proxy). The body's `type`
 * and id field differ by kind — ORGANIZATION sends `schoolId`, DISTRICT sends `districtId`. Success is 201;
 * on any other status the backend's `message` is returned for the UI to show in the right place.
 */
export async function submitClaim(input: ClaimSubmission): Promise<ClaimResponse> {
  const body =
    input.kind === "district"
      ? { type: "DISTRICT", districtId: input.entityId, title: input.title, email: input.email }
      : { type: "ORGANIZATION", schoolId: input.entityId, title: input.title, email: input.email };

  try {
    const res = await fetch(routes.api.proxyFanhubClaimSubmit, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const json = (await res.json().catch(() => null)) as ApiEnvelope<unknown> | null;

    return {
      ok: res.status === 201 && json?.success === true,
      status: res.status,
      message: json?.message || "Something went wrong. Please try again.",
    };
  } catch {
    return { ok: false, status: 0, message: "Couldn't reach the server. Please try again." };
  }
}
