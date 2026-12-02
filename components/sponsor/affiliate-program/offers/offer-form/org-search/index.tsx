"use client";

import { useState } from "react";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import CheckField from "@/components/common/check-field";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import { HINT } from "@/components/sponsor/styles";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import OrgResult from "@/components/sponsor/affiliate-program/org-result";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { EMPTY, LABEL, SELECT } from "@/components/sponsor/affiliate-program/styles";
import { radiusOptions } from "@/components/sponsor/affiliate-program/organizations/find-organizations/data";
import type { MerchantOrgFilters, OrgSearchItem, OrgSearchPage } from "@/utils/types/affiliate-program";

const PAGE_SIZE = 8;

interface OrgSearchProps {
  // The ticked stores the server can search around (on, with a map pin).
  storeIds: string[];
  // The organizations ticked on the offer (schoolIds).
  picked: string[];
  // The most organizations an offer can have.
  max: number;
  onToggle: (item: OrgSearchItem, on: boolean) => void;
}

// The offer form's compact Find organizations: near the stores ticked on the form, or by name anywhere. A
// ticked result goes on the offer and, on save, into the merchant's organizations (schoolIds,
// FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.1, §2.5).
export default function OrgSearch({ storeIds, picked, max, onToggle }: OrgSearchProps) {
  const filters = useAffiliateGet<MerchantOrgFilters>(routes.api.merchantOrganizationFilters).view ?? null;
  const [text, setText] = useState("");
  const query = useDebouncedValue(text.trim());
  const [radius, setRadius] = useState<string | null>(null);
  const miles = radius ?? String(filters?.radiusDefaultMiles ?? 25);
  const stores = storeIds.join(",");

  // A new search starts on its first page.
  const key = `${query}|${stores}|${miles}`;
  const [paging, setPaging] = useState({ key, page: 1 });
  const page = paging.key === key ? paging.page : 1;

  const params = query
    ? { search: query, page, limit: PAGE_SIZE }
    : stores
      ? { brandLocationIds: stores, radiusMiles: Number(miles), sort: "NEAREST", page, limit: PAGE_SIZE }
      : null;
  const list = useAffiliateGet<OrgSearchPage>(params ? routes.api.merchantOrganizations : null, params ?? undefined);
  const view = list.view;
  const full = picked.length >= max;

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className={LABEL}>Find organizations</p>
        <p className={HINT}>
          {query
            ? "Organizations matching the name, anywhere."
            : stores
              ? "Organizations near the stores you ticked, nearest first. Or search by name."
              : "Tick a store to see organizations near it, or search by name."}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_200px] items-end">
        <SearchInput
          variant="dark"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search by name or city"
          aria-label="Search organizations to add"
          maxLength={120}
        />
        <Select
          label="Radius"
          name="offer-org-radius"
          value={miles}
          onChange={(e) => setRadius(e.target.value)}
          options={radiusOptions(filters).map((o) => ({ ...o, label: `Within ${o.label}` }))}
          disabled={Boolean(query) || !stores}
          variant="dark"
          labelClassName="sr-only"
          selectClassName={SELECT}
        />
      </div>

      {!params ? null : list.loading ? (
        <Loader />
      ) : !view ? (
        <p className={EMPTY}>{list.error ?? "Couldn't load the organizations, please try again."}</p>
      ) : view.items.length === 0 ? (
        <p className={EMPTY}>
          {query ? "No organization matches that name." : "No organization near these stores. Try a wider radius."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((item) => {
            const checked = picked.includes(item.schoolId);
            return (
              <OrgResult key={item.schoolId} item={item} compact>
                {item.added && <StatusBadge label="In your organizations" tone="grey" />}
                <CheckField
                  id={`offer-org-find-${item.schoolId}`}
                  checked={checked}
                  onChange={(on) => onToggle(item, on)}
                  disabled={!checked && full}
                  label={<span className="text-sm">{checked ? "On this offer" : "Add to offer"}</span>}
                  ariaLabel={`Put ${item.name ?? "this organization"} on the offer`}
                />
              </OrgResult>
            );
          })}
        </div>
      )}

      {view && view.pagination.totalPages > 1 && (
        <Pagination page={page} pageCount={view.pagination.totalPages} onChange={(next) => setPaging({ key, page: next })} />
      )}
    </div>
  );
}
