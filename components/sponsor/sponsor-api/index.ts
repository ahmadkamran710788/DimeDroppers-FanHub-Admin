import { activationItemKey } from "@/context/sponsor-cart";
import { backendFetch } from "@/utils/api-call";
import { backendRequest, toQuery, type FieldError, type QueryParams } from "@/utils/backend-request";
import { routes } from "@/utils/routes";
import { ownGamesOf, type OwnGames } from "@/components/sponsor/package-splits/data";
import type { PackageActivation, PackageActivationStatus, PackageActivationsPage } from "@/utils/types/sponsor-packages";

export { toQuery, type FieldError, type QueryParams };

export interface SponsorApiResult<T> {
  status: number;
  // data[0] of the envelope on success.
  view?: T;
  // The backend's own message on failure (e.g. 409 "The package price has changed…").
  message?: string;
  // data.errors on a validation failure; empty otherwise (429 and 500 bodies have none).
  errors?: FieldError[];
}

const NETWORK_ERROR = "Please check your network and try again.";

// The sponsor-packages, sponsor profile and Sponsor AI calls, which answer in data[0]: backendRequest, so the
// backend's message reaches the screen untouched and nothing is cached (prices and availability change after an
// activation).
export async function sponsorRequest<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  endpoint: string,
  options: { params?: QueryParams; body?: unknown; headers?: Record<string, string> } = {}
): Promise<SponsorApiResult<T>> {
  const { data, ...result } = await backendRequest<T[]>(method, endpoint, options);
  return result.message === undefined ? { status: result.status, view: data?.[0] } : result;
}

// For the few endpoints that answer their list directly in `data` (not in data[0]), e.g. GET
// /sponsor-profile/locations/fetches: the whole list on success.
export async function sponsorList<T>(
  endpoint: string,
  params?: QueryParams
): Promise<{ status: number; items?: T[]; message?: string }> {
  try {
    const res = await backendFetch(`${endpoint}${toQuery(params)}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (res.ok) return { status: res.status, items: Array.isArray(json?.data) ? (json.data as T[]) : [] };
    return { status: res.status, message: json?.message || "Something went wrong, please try again." };
  } catch {
    return { status: 0, message: NETWORK_ERROR };
  }
}

// What the sponsor holds of one package or physical asset (by holdingKey): the stores (ids) it is active for (empty
// when activated without stores) and, for a package, the games of the parts they have.
export interface ActiveHolding {
  stores: Set<string>;
  games: OwnGames;
}

// holdingKey → what the sponsor holds there.
export type ActiveActivations = Map<string, ActiveHolding>;

// The packages and physical assets the sponsor already has active (at one organization, or anywhere), or in
// another status (PENDING_PAYMENT: still being paid, which holds them too). A package part is held by one sponsor,
// so it's never activated twice (another part can be); a physical asset gives each sponsor one spot. Up to the
// API's page cap; null when it fails.
export async function activeActivations(
  schoolId?: string,
  status: PackageActivationStatus = "ACTIVE"
): Promise<ActiveActivations | null> {
  const r = await sponsorRequest<PackageActivationsPage>("GET", routes.api.sponsorActivations, {
    params: { status, schoolId, page: 1, limit: 100 },
  });
  if (!r.view) return null;
  const byKey = new Map<string, PackageActivation[]>();
  for (const activation of r.view.items) {
    const key = activationItemKey(activation);
    byKey.set(key, [...(byKey.get(key) ?? []), activation]);
  }
  const active: ActiveActivations = new Map();
  for (const [key, activations] of byKey) {
    const stores = new Set<string>();
    for (const a of activations) for (const location of a.locations ?? []) if (location.id) stores.add(location.id);
    active.set(key, { stores, games: ownGamesOf(activations) });
  }
  return active;
}

// "$1,234.50" from cents; never rounded.
export const formatCents = (cents: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
