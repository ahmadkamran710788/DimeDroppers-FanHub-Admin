"use client";

import { useState } from "react";
import { cn } from "@/utils/cn";
import { validateAndSetErrors } from "@/utils/validation";
import Button from "@/components/common/button";
import FilterChips from "@/components/common/filter-chips";
import Input from "@/components/common/input";
import MultiSelect, { ALL, type MultiSelectValue } from "@/components/common/multi-select";
import Select from "@/components/common/select";
import { HINT } from "@/components/sponsor/styles";
import { ACTION_OUTLINE, ACTION_PRIMARY, INPUT, LABEL, SELECT } from "@/components/sponsor/affiliate-program/styles";
import { affiliateOrgSearchSchema } from "@/components/sponsor/affiliate-program/organizations/find-organizations/schema";
import {
  MAX_PICKED_STORES,
  TEXT_MAX,
  chipOptions,
  defaultSearch,
  radiusOptions,
  searchesNearby,
  type AffiliateOrgSearch,
} from "@/components/sponsor/affiliate-program/organizations/find-organizations/data";
import type { MerchantLocation, MerchantOrgFilters } from "@/utils/types/affiliate-program";

// A text button that reads as a link inside a hint.
const LINK = "inline text-[13px] font-normal text-[#c9b8ff] underline hover:text-white";

// The form as typed: the stores and radius stay null until the merchant changes them, so they follow the
// default (all the stores at the default radius) once the stores and filters have loaded.
interface FilterForm extends Omit<AffiliateOrgSearch, "stores" | "radius"> {
  stores: MultiSelectValue | null;
  radius: string | null;
}

const EMPTY_FORM: FilterForm = {
  name: "",
  type: "",
  stores: null,
  place: "",
  radius: null,
  sports: [],
  genders: [],
};

interface SearchFiltersProps {
  // The chips, radius options and default from GET /organizations/filters; null while they load.
  filters: MerchantOrgFilters | null;
  // The stores that can be searched around (on, with a map pin); null while they load.
  stores: MerchantLocation[] | null;
  // Called with the validated filters when the merchant presses Show organizations.
  onSearch: (search: AffiliateOrgSearch) => void;
  // Clear filters: the results go too, until the next search.
  onClear: () => void;
  // A search is running: the button waits.
  searching?: boolean;
}

// Find organizations' filters, as on the sponsor search: name and type, then where (around some or all of the
// stores, or around a typed place, with a radius), sports and genders. Changes apply on submit.
export default function SearchFilters({ filters, stores, onSearch, onClear, searching = false }: SearchFiltersProps) {
  const [form, setForm] = useState<FilterForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fallback = defaultSearch(stores?.length ?? 0, filters);
  const current: AffiliateOrgSearch = {
    ...form,
    stores: form.stores ?? fallback.stores,
    radius: form.radius ?? fallback.radius,
  };
  // The API searches around the stores or around a place, never both: a typed place sets the stores aside.
  const placeInUse = form.place.trim() !== "";

  function update<K extends keyof FilterForm>(field: K, value: FilterForm[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  // Everything back to the defaults, with no results until the next search.
  function clear() {
    setForm(EMPTY_FORM);
    setErrors({});
    onClear();
  }

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!(await validateAndSetErrors(affiliateOrgSearchSchema, current, setErrors))) return;
    onSearch({ ...current, name: current.name.trim(), place: current.place.trim() });
  }

  const storeOptions = (stores ?? []).map((s) => ({
    label: s.name || "Unnamed store",
    value: s.id,
    hint: [s.city, s.state].filter(Boolean).join(", ") || undefined,
  }));

  return (
    <form aria-label="Filters" noValidate onSubmit={search} className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <Input
          label="Organization name or city"
          name="affiliate-org-name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="Search by name"
          error={errors.name}
          maxLength={TEXT_MAX}
          variant="dark"
          className="min-w-0"
          labelClassName={LABEL}
          inputClassName={INPUT}
        />
        <div className="flex flex-col gap-2 min-w-0">
          <div className={LABEL}>Organization type</div>
          <FilterChips
            variant="pill"
            ariaLabel="Organization type"
            options={[{ label: "All", value: "" }, ...chipOptions(filters?.organizationTypes)]}
            value={form.type}
            onChange={(type) => update("type", type)}
          />
        </div>
      </div>

      {/* Where: around the stores OR around a place; one radius for either. */}
      <div className="flex flex-col gap-2">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[2fr_2fr_1fr] items-start">
          <MultiSelect
            label="Near my stores"
            name="affiliate-org-stores"
            value={current.stores}
            onChange={(picked) => update("stores", picked)}
            options={storeOptions}
            allLabel={`All my stores (${stores?.length ?? 0})`}
            max={MAX_PICKED_STORES}
            countLabel={(count) => `${count} stores`}
            placeholder={!stores ? "Loading your stores…" : stores.length ? "Anywhere" : "No store to search around"}
            searchPlaceholder="Search your stores"
            disabled={!stores?.length || placeInUse}
            variant="dark"
            className="min-w-0"
            labelClassName={cn(LABEL, placeInUse && "opacity-50")}
            selectClassName={SELECT}
          />
          <Input
            label="Or near a place"
            name="affiliate-org-place"
            value={form.place}
            onChange={(e) => update("place", e.target.value)}
            placeholder="City and state, ZIP, or a state"
            error={errors.place}
            maxLength={TEXT_MAX}
            variant="dark"
            className="min-w-0"
            labelClassName={LABEL}
            inputClassName={INPUT}
          />
          <Select
            label="Radius"
            name="affiliate-org-radius"
            value={current.radius}
            onChange={(e) => update("radius", e.target.value)}
            options={radiusOptions(filters)}
            disabled={!searchesNearby(current)}
            variant="dark"
            className="min-w-0"
            labelClassName={LABEL}
            selectClassName={SELECT}
          />
        </div>
        {placeInUse ? (
          <p className={HINT}>
            Searching near the place: a state shows every organization in it, a city or ZIP searches within the
            radius.{" "}
            <Button variant="text" size="sm" label="Clear the place" onClick={() => update("place", "")} className={LINK} />{" "}
            to search near your stores instead.
          </p>
        ) : (
          stores &&
          !stores.length && (
            <p className={HINT}>
              None of your stores taking part has a map location yet, so search near a place or by name.
            </p>
          )
        )}
        {!placeInUse && current.stores !== ALL && current.stores.length === 0 && stores && stores.length > 0 && (
          <p className={HINT}>No store picked: the search covers every organization, at any distance.</p>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between gap-3 flex-wrap">
            <div className={LABEL}>Sports · select any</div>
            <div className={HINT}>{`${form.sports.length} selected`}</div>
          </div>
          <FilterChips
            variant="pill"
            multiple
            ariaLabel="Sports"
            options={chipOptions(filters?.sports)}
            value={form.sports}
            onChange={(sports) => update("sports", sports)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between gap-3 flex-wrap">
            <div className={LABEL}>Gender · select any</div>
            <div className={HINT}>{`${form.genders.length} selected`}</div>
          </div>
          <FilterChips
            variant="pill"
            multiple
            ariaLabel="Gender"
            options={chipOptions(filters?.genders)}
            value={form.genders}
            onChange={(genders) => update("genders", genders)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 flex-wrap">
        <Button label="Clear filters" onClick={clear} className={ACTION_OUTLINE} />
        {/* Waits for the stores, so "All my stores" means something. */}
        <Button
          type="submit"
          label={searching ? "Searching…" : "Show organizations"}
          disabled={searching || !stores}
          className={ACTION_PRIMARY}
        />
      </div>
    </form>
  );
}
