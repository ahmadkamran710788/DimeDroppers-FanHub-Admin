// Find organizations in the Affiliate Program: the search form's shape and its query for
// GET /fanhub/merchant-program/organizations. The chips, radius options and sorts come from
// GET /organizations/filters (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.2–2.3).

import { ALL, type MultiSelectValue } from "@/components/common/multi-select";
import type {
  MerchantLocation,
  MerchantOrgFilters,
  OrgSearchPage,
  OrgSearchSort,
} from "@/utils/types/affiliate-program";
import type { FilterOption } from "@/utils/types/sponsor-packages";

// What the merchant searches with (chip values are the API codes, e.g. "FOOTBALL").
export interface AffiliateOrgSearch {
  // Part of the organization's name or city; "" for any.
  name: string;
  // An organizationType code ("SCHOOL"…); "" for every type.
  type: string;
  // The merchant's stores to search around: ALL, or the picked store ids; [] for anywhere.
  stores: MultiSelectValue;
  // A place typed instead of stores: a state ("Texas", "TX") or a city / ZIP searched with the radius.
  place: string;
  // Miles around the stores or the place.
  radius: string;
  sports: string[];
  // BOYS / GIRLS / COED.
  genders: string[];
}

export const PAGE_SIZE = 20;
// The API takes up to this many store ids, or ALL.
export const MAX_PICKED_STORES = 50;
// The API's limit on the name, also kept for the place.
export const TEXT_MAX = 120;
// When GET /organizations/filters hasn't answered.
const FALLBACK_RADIUS = 25;

// Stores the server can search around: switched on in the program and with a map pin (it refuses a named
// store without one).
export const searchableStores = (stores: MerchantLocation[]) =>
  stores.filter((s) => s.isActive && s.latitude !== null && s.longitude !== null);

// Near some of the merchant's stores (a typed place wins: the API takes one or the other).
export const nearStores = (search: AffiliateOrgSearch) =>
  search.place.trim() === "" && (search.stores === ALL || search.stores.length > 0);

// With a radius, so Nearest means something.
export const searchesNearby = (search: AffiliateOrgSearch) => search.place.trim() !== "" || nearStores(search);

// The first search: around every store at the default radius, or anywhere without a store to search around.
export const defaultSearch = (storeCount: number, filters: MerchantOrgFilters | null): AffiliateOrgSearch => ({
  name: "",
  type: "",
  stores: storeCount > 0 ? ALL : [],
  place: "",
  radius: String(filters?.radiusDefaultMiles ?? FALLBACK_RADIUS),
  sports: [],
  genders: [],
});

// The radius choices: the API's list plus its default, smallest first.
export const radiusOptions = (filters: MerchantOrgFilters | null) =>
  [...new Set([...(filters?.radiusOptions ?? []), filters?.radiusDefaultMiles ?? FALLBACK_RADIUS])]
    .sort((a, b) => a - b)
    .map((miles) => ({ value: String(miles), label: `${miles} miles` }));

export const chipOptions = (options: FilterOption[] | undefined) =>
  (options ?? []).map((o) => ({ label: o.label, value: o.code }));

// The query: lists as comma-separated codes; no sort means the API's (Nearest with a radius, else Name).
export function searchParams(search: AffiliateOrgSearch, sort: OrgSearchSort | null, page: number) {
  const name = search.name.trim();
  const place = search.place.trim();
  return {
    ...(name && { search: name }),
    ...(search.type && { organizationType: search.type }),
    ...(place && { location: place }),
    ...(nearStores(search) && {
      brandLocationIds: search.stores === ALL ? ALL : search.stores.join(","),
    }),
    ...(searchesNearby(search) && search.radius && { radiusMiles: Number(search.radius) }),
    ...(search.sports.length && { sports: search.sports.join(",") }),
    ...(search.genders.length && { genders: search.genders.join(",") }),
    ...(sort && { sort }),
    page,
    limit: PAGE_SIZE,
  };
}

// Where the search that's shown looked: "within 25 mi of all your stores", "in Texas", or "anywhere".
export function areaOf(search: AffiliateOrgSearch, view: OrgSearchPage) {
  if (view.state) return `in ${view.state.name}`;
  if (view.centre) return `within ${view.radiusMiles ?? view.centre.radiusMiles} mi of ${view.centre.label}`;
  if (view.stores) {
    const which =
      search.stores === ALL
        ? "all your stores"
        : view.stores.length === 1
          ? view.stores[0].name || view.stores[0].city || "your store"
          : `${view.stores.length} of your stores`;
    return `within ${view.radiusMiles} mi of ${which}`;
  }
  return "anywhere";
}
