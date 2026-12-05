"use client";

import { useState } from "react";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import MultiSelect, { ALL, type MultiSelectOption } from "@/components/common/multi-select";
import RemovableChips, { type RemovableChip } from "@/components/common/removable-chips";
import { HINT } from "@/components/sponsor/styles";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import LogoMark from "@/components/sponsor/affiliate-program/logo-mark";
import { LABEL, SELECT } from "@/components/sponsor/affiliate-program/styles";
import type { OrgSearchItem, OrgSearchPage } from "@/utils/types/affiliate-program";

// The API's most per page; as many as an offer can have, so the list needs no paging.
const LIMIT = 50;

interface OrgPickerProps {
  // The ticked stores the server can search around (on, with a map pin).
  storeIds: string[];
  // A store is ticked: the dropdown opens only then.
  enabled: boolean;
  // The organizations ticked on the offer (schoolIds).
  value: string[];
  // The ticked organizations with their names, in the order picked; `warn` marks one removed since.
  chips: RemovableChip[];
  // Some ticked organization isn't in the merchant's organizations yet (it's added on save).
  hasNew: boolean;
  // The most organizations an offer can have.
  max: number;
  error?: string;
  // The new list, with the search results just ticked (so their names outlive the search).
  onChange: (ids: string[], picked: OrgSearchItem[]) => void;
}

// The offer form's Organizations dropdown: organizations near the stores ticked on the form (the API's default
// radius, 25 miles, nearest first), or by name anywhere, picked in one list. A ticked one goes on the offer and,
// on save, into the merchant's organizations (schoolIds, FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2.1, §2.5).
export default function OrgPicker({ storeIds, enabled, value, chips, hasNew, max, error, onChange }: OrgPickerProps) {
  const [text, setText] = useState("");
  const query = useDebouncedValue(text.trim());
  const stores = storeIds.join(",");

  const params = query
    ? { search: query, page: 1, limit: LIMIT }
    : stores
      ? { brandLocationIds: stores, sort: "NEAREST", page: 1, limit: LIMIT }
      : null;
  const list = useAffiliateGet<OrgSearchPage>(
    enabled && params ? routes.api.merchantOrganizations : null,
    params ?? undefined
  );
  const items = list.view?.items ?? [];
  const total = list.view?.pagination.total ?? 0;

  const options: MultiSelectOption[] = items.map((item) => ({
    value: item.schoolId,
    label: item.name ?? "Organization",
    hint:
      [
        item.organizationTypeLabel,
        [item.city, item.state].filter(Boolean).join(", "),
        item.distanceMiles !== null ? `${item.distanceMiles} mi` : null,
      ]
        .filter(Boolean)
        .join(" · ") || undefined,
    icon: <LogoMark logoUrl={item.logoUrl} name={item.name} size={32} />,
    badge: item.added ? "In your organizations" : undefined,
  }));

  function pick(next: string[]) {
    onChange(
      next,
      items.filter((i) => next.includes(i.schoolId) && !value.includes(i.schoolId))
    );
  }

  const listHint = query
    ? "Organizations matching the name, anywhere."
    : stores
      ? "Within 25 miles of your ticked stores, nearest first. Or search by name."
      : "Your ticked stores have no map pin yet. Search by name.";
  const emptyText = !params
    ? "Type a name to find organizations."
    : !list.view
      ? (list.error ?? "Couldn't load the organizations, please try again.")
      : query
        ? "No organization matches that name."
        : "No organization within 25 miles of these stores. Try searching by name.";
  const footer =
    total > items.length
      ? `Showing the ${query ? "first" : "nearest"} ${items.length} of ${total.toLocaleString("en-US")}. ${
          query ? "Type more of the name to narrow it." : "Search by name for the others."
        }`
      : undefined;

  return (
    <div className="flex flex-col gap-2">
      <MultiSelect
        label="Organizations"
        name="offer-organizations"
        value={value}
        onChange={(next) => pick(next === ALL ? [] : next)}
        options={options}
        max={max}
        countLabel={(n) => `${n} organization${n === 1 ? "" : "s"}`}
        placeholder={enabled ? "Pick organizations" : "Tick a store first"}
        searchPlaceholder="Search by name or city"
        disabled={!enabled}
        onSearch={setText}
        loading={list.loading}
        emptyText={emptyText}
        listHint={listHint}
        footer={footer}
        error={error}
        variant="dark"
        // The list opens as wide as the field; wider, its rows get hard to scan.
        className="max-w-[640px]"
        labelClassName={LABEL}
        selectClassName={SELECT}
      />
      <RemovableChips
        items={chips}
        onRemove={(id) => onChange(value.filter((v) => v !== id), [])}
        ariaLabel="Organizations on this offer"
        className="mt-1"
      />
      <p className="text-[13px] text-[#a8a8a8]">
        {value.length} of up to {max} picked
      </p>
      {chips.some((c) => c.warn) && (
        <p className="text-[13px] text-[#ffc999]">
          Highlighted ones were removed from your organizations. Keep them to add them back when you save, or remove
          them.
        </p>
      )}
      {hasNew && <p className={HINT}>Organizations not yet in your organizations are added to them when you save.</p>}
    </div>
  );
}
