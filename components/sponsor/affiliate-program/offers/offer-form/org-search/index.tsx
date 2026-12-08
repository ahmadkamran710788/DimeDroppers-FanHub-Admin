"use client";

import { useState } from "react";
import { routes } from "@/utils/routes";
import { useDebouncedValue } from "@/utils/use-debounced-value";
import Loader from "@/components/common/loader";
import RemovableChips, { type RemovableChip } from "@/components/common/removable-chips";
import SearchInput from "@/components/common/search-input";
import { HINT } from "@/components/sponsor/styles";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import OrgRow from "@/components/sponsor/affiliate-program/offers/offer-form/org-row";
import { LABEL } from "@/components/sponsor/affiliate-program/styles";
import type { OrgSearchItem, OrgSearchPage } from "@/utils/types/affiliate-program";

// Results shown for a name; more of the name narrows them.
const LIMIT = 10;

interface OrgSearchProps {
  // The organizations ticked on the offer (schoolIds).
  value: string[];
  // The most organizations an offer can have.
  max: number;
  // Ticked organizations not shown under a ticked store (picked by name, or a draft's far ones); null while the
  // ticked stores' lists load, so they don't flash here first.
  chips: RemovableChip[] | null;
  // Some ticked organization isn't in the merchant's organizations yet (it's added on save).
  hasNew: boolean;
  error?: string;
  onPick: (org: OrgSearchItem, checked: boolean) => void;
  onRemove: (schoolId: string) => void;
}

// Under the offer form's stores: add an organization by name (or city), anywhere, for one not near a ticked store.
// Those picks show as chips here; the organizations near a store are ticked under the store.
export default function OrgSearch({ value, max, chips, hasNew, error, onPick, onRemove }: OrgSearchProps) {
  const [text, setText] = useState("");
  const query = useDebouncedValue(text.trim());
  const list = useAffiliateGet<OrgSearchPage>(
    query ? routes.api.merchantOrganizations : null,
    query ? { search: query, page: 1, limit: LIMIT } : undefined
  );
  const items = list.view?.items ?? [];
  const total = list.view?.pagination.total ?? 0;
  const full = value.length >= max;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="offer-org-search" className={LABEL}>
        Add an organization by name
      </label>
      <SearchInput
        id="offer-org-search"
        variant="dark"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search by name or city"
        className="max-w-[640px]"
      />
      {query && (
        <div className="max-w-[640px] flex flex-col gap-1 rounded-[12px] border border-[#2a2a2a] bg-[#0b0b0b] px-4 py-3">
          {list.loading ? (
            <Loader size="sm" className="justify-start py-2" />
          ) : !list.view ? (
            <p className="text-[13px] text-[#ff9a9a]">
              {list.error ?? "Couldn't search the organizations, please try again."}
            </p>
          ) : items.length === 0 ? (
            <p className={HINT}>No organization matches that name.</p>
          ) : (
            items.map((org) => (
              <OrgRow
                key={org.schoolId}
                idPrefix="offer-org-search"
                org={org}
                checked={value.includes(org.schoolId)}
                full={full}
                onChange={(checked) => onPick(org, checked)}
              />
            ))
          )}
          {total > items.length && (
            <p className={HINT}>
              Showing the first {items.length} of {total.toLocaleString("en-US")}. Type more of the name to narrow it.
            </p>
          )}
        </div>
      )}
      {chips && chips.length > 0 && (
        <RemovableChips items={chips} onRemove={onRemove} ariaLabel="Organizations picked by name" className="mt-1" />
      )}
      <p className="text-[13px] text-[#a8a8a8]">
        {value.length} of up to {max} organizations picked
      </p>
      {chips?.some((c) => c.warn) && (
        <p className="text-[13px] text-[#ffc999]">
          Highlighted ones were removed from your organizations. Keep them to add them back when you save, or remove
          them.
        </p>
      )}
      {hasNew && <p className={HINT}>Organizations not yet in your organizations are added to them when you save.</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
