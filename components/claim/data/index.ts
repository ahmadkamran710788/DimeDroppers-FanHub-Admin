import { routes } from "@/utils/routes";

// What the claimer picks on the first step. Each kind has its own search and its own claim submission,
// but the two flows are otherwise identical, so they share the row shape (ClaimEntity) and the email step.
export type ClaimKind = "organization" | "district";

// One row shown in a claim list — an organization or a district.
export interface ClaimEntity {
  id: string;
  name: string;
  // Display location, e.g. "Pleasanton, CA" (derived from the item's city/state, falling back to address).
  location: string;
  logoUrl?: string;
}

// Kept as an alias so existing imports (`ClaimOrganization`) still resolve; a district row is the same shape.
export type ClaimOrganization = ClaimEntity;
export type ClaimDistrict = ClaimEntity;

// The relevant fields of a `fanhub/schools/list` result item (data[0].items[]). The API returns more;
// only what the claim list needs is typed here.
interface SchoolListItem {
  id: string;
  name?: string;
  address?: string;
  city?: string | null;
  state?: string | null;
  logoUrl?: string | null;
}

interface SchoolListResponse {
  data?: Array<{ items?: SchoolListItem[] }>;
}

// "City, ST" when both are present, otherwise the full address (as the app derives it).
const toLocation = (item: SchoolListItem): string => {
  const cityState = [item.city, item.state].filter(Boolean).join(", ");
  return cityState || item.address || "";
};

// Per-session cache of results by normalized query, so re-typing or backspacing to a query already
// searched is instant (no network round-trip). The school list barely changes within a claim session.
const resultCache = new Map<string, ClaimOrganization[]>();

/**
 * Searches organizations (schools) for the public claim page. Posts to our own same-origin route
 * (`/api/fanhub-claim/schools`), which attaches the secret x-fanhub-key and forwards to the backend —
 * a plain `fetch`, not `apiCall`, so this session-less public page is never signed out on a 401. Only the
 * free-text search is sent (no sport/level/state filters). Throws on failure; the caller shows the error
 * state. Pass an AbortSignal so a superseded keystroke's request can be cancelled.
 */
export async function searchOrganizations(search: string, signal?: AbortSignal): Promise<ClaimOrganization[]> {
  const key = search.trim().toLowerCase();
  const cached = resultCache.get(key);
  if (cached) return cached;

  const res = await fetch(routes.api.proxyFanhubSchoolsList, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ search }),
    cache: "no-store",
    signal,
  });
  if (!res.ok) throw new Error(`School search failed (${res.status}).`);

  const json = (await res.json()) as SchoolListResponse;
  const items = json?.data?.[0]?.items ?? [];
  const organizations = items.map((item) => ({
    id: item.id,
    name: item.name || "Unnamed organization",
    location: toLocation(item),
    logoUrl: item.logoUrl ?? undefined,
  }));

  resultCache.set(key, organizations);
  return organizations;
}

// --- Districts -------------------------------------------------------------------------------------------
// Dummy district data until the real district-search API exists. When it does, mirror searchOrganizations:
// post to a same-origin proxy route that attaches x-fanhub-key and forwards to the backend's district list,
// then map the items to ClaimDistrict here. The component side needs no change — only this function does.
const DUMMY_DISTRICTS: ClaimDistrict[] = [
  { id: "d1", name: "Pleasanton Unified School District", location: "Pleasanton, CA" },
  { id: "d2", name: "Fremont Union High School District", location: "Sunnyvale, CA" },
  { id: "d3", name: "Austin Independent School District", location: "Austin, TX" },
  { id: "d4", name: "Denver Public Schools", location: "Denver, CO" },
  { id: "d5", name: "Miami-Dade County Public Schools", location: "Miami, FL" },
  { id: "d6", name: "Chicago Public Schools", location: "Chicago, IL" },
  { id: "d7", name: "Seattle Public Schools", location: "Seattle, WA" },
  { id: "d8", name: "Boston Public Schools", location: "Boston, MA" },
];

/**
 * Searches districts for the public claim page. Dummy for now — filters a static list by name/location and
 * resolves after a short delay so the loader behaves like the real network call. Same signature as
 * searchOrganizations (query + AbortSignal) so the shared EntityStep can use either interchangeably.
 */
export async function searchDistricts(search: string, signal?: AbortSignal): Promise<ClaimDistrict[]> {
  const key = search.trim().toLowerCase();

  const results = key
    ? DUMMY_DISTRICTS.filter(
        (d) => d.name.toLowerCase().includes(key) || d.location.toLowerCase().includes(key)
      )
    : DUMMY_DISTRICTS;

  // Simulate the request so a superseded keystroke can still be aborted (mirrors the real search).
  await new Promise((resolve, reject) => {
    const t = setTimeout(resolve, 200);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

  return results;
}

// --- Schools in a district -------------------------------------------------------------------------------
// Shown read-only on the email step when a district is being claimed, so the claimer sees which schools the
// district covers. Dummy for now — swap getDistrictSchools for the real API later (same signature).
export interface DistrictSchool {
  id: string;
  name: string;
  location: string;
}

const DUMMY_DISTRICT_SCHOOLS: Record<string, DistrictSchool[]> = {
  d1: [
    { id: "d1-s1", name: "Amador Valley High School", location: "Pleasanton, CA" },
    { id: "d1-s2", name: "Foothill High School", location: "Pleasanton, CA" },
    { id: "d1-s3", name: "Village High School", location: "Pleasanton, CA" },
    { id: "d1-s4", name: "Harvest Park Middle School", location: "Pleasanton, CA" },
  ],
  d2: [
    { id: "d2-s1", name: "Fremont High School", location: "Sunnyvale, CA" },
    { id: "d2-s2", name: "Homestead High School", location: "Cupertino, CA" },
    { id: "d2-s3", name: "Cupertino High School", location: "Cupertino, CA" },
    { id: "d2-s4", name: "Monta Vista High School", location: "Cupertino, CA" },
    { id: "d2-s5", name: "Lynbrook High School", location: "San Jose, CA" },
  ],
};

// Any district without its own dummy list falls back to this, so every district shows something for now.
const GENERIC_DISTRICT_SCHOOLS: DistrictSchool[] = [
  { id: "gen-s1", name: "Central High School", location: "—" },
  { id: "gen-s2", name: "North High School", location: "—" },
  { id: "gen-s3", name: "West Middle School", location: "—" },
];

/**
 * Lists the schools inside a district (read-only). Dummy for now — returns a static list after a short
 * delay so the loader behaves like the real call. Same signature as the real API will have
 * (districtId + AbortSignal), so swapping the body is the only change needed later.
 */
export async function getDistrictSchools(districtId: string, signal?: AbortSignal): Promise<DistrictSchool[]> {
  await new Promise((resolve, reject) => {
    const t = setTimeout(resolve, 250);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

  return DUMMY_DISTRICT_SCHOOLS[districtId] ?? GENERIC_DISTRICT_SCHOOLS;
}

// --- Claim submission ------------------------------------------------------------------------------------
export interface ClaimSubmission {
  // The id of the chosen organization or district.
  entityId: string;
  title: string;
  email: string;
}

/**
 * Submits an organization claim. UI-only placeholder for now — simulates a short request and succeeds.
 * TODO: POST { organizationId, title, email } to the organization-claim endpoint and return res.ok.
 */
export async function submitOrganizationClaim(input: ClaimSubmission): Promise<boolean> {
  void input;
  await new Promise((resolve) => setTimeout(resolve, 700));
  return true;
}

/**
 * Submits a district claim. UI-only placeholder for now — simulates a short request and succeeds.
 * TODO: POST { districtId, title, email } to the district-claim endpoint and return res.ok.
 */
export async function submitDistrictClaim(input: ClaimSubmission): Promise<boolean> {
  void input;
  await new Promise((resolve) => setTimeout(resolve, 700));
  return true;
}
