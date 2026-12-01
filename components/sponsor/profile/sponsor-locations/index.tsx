"use client";

import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import Pagination from "@/components/common/pagination";
import Tabs from "@/components/common/tabs";
import { sponsorRequest, type SponsorApiResult } from "@/components/sponsor/sponsor-api";
import LocationForm from "@/components/sponsor/profile/location-form";
import LocationRow from "@/components/sponsor/profile/location-row";
import {
  ALL_STATES,
  LOCATION_FIELDS,
  PAGE_SIZE,
  locationFields,
  locationLabel,
  locationStateKey,
  stateTabs,
  type LocationFields,
} from "@/components/sponsor/profile/data";
import { CARD_TITLE, PROFILE_CARD, SMALL_BUTTON } from "@/components/sponsor/profile/styles";
import type {
  RemovedSponsorLocation,
  SponsorLocation,
  SponsorLocationInput,
  SponsorProfileView,
} from "@/utils/types/sponsor-profile";

// The form's fields as the API names them; "" is not given (null when it clears a saved value).
const toInput = (f: LocationFields) => ({
  name: f.name || null,
  address: f.street || null,
  city: f.city || null,
  state: f.state || null,
  zipCode: f.zip || null,
});

// The pin typed in the form, or null when it's left empty (the form checks both or neither).
const formPoint = (f: LocationFields) =>
  f.latitude && f.longitude ? { latitude: Number(f.latitude), longitude: Number(f.longitude) } : null;

// A new location: only the parts that were filled in.
const newLocationInput = (f: LocationFields): SponsorLocationInput => ({
  ...Object.fromEntries(Object.entries(toInput(f)).filter(([, value]) => value !== null)),
  ...formPoint(f),
});

// An edited location: only the parts that changed. A changed pin is sent whole (the API takes latitude and
// longitude together) and wins; otherwise a changed address is placed on the map again.
const changedLocationInput = (location: SponsorLocation, f: LocationFields): SponsorLocationInput => {
  const saved = locationFields(location);
  const moved = f.latitude !== saved.latitude || f.longitude !== saved.longitude;
  return {
    ...Object.fromEntries(Object.entries(toInput(f)).filter(([key, value]) => value !== location[key as keyof SponsorLocation])),
    ...(moved ? formPoint(f) : null),
  };
};

interface SponsorLocationsProps {
  locations: SponsorLocation[];
  // There is a main location (an older account may have none until it adds one).
  hasMain: boolean;
  // Applies a saved change to the profile shown.
  onChange: (update: (profile: SponsorProfileView) => SponsorProfileView) => void;
  // Reloads the profile, e.g. when a location was already removed elsewhere, or the main one changed.
  reload: () => void;
}

// The sponsor's locations, the centers of their organization search: the main one first, then the stores
// found by Fetch locations and the ones added here. Paged PAGE_SIZE at a time (a national brand can have
// hundreds); they all come with the profile, so the pages are cut here, and so are the state tabs (the API
// has no state filter).
export default function SponsorLocations({ locations, hasMain, onChange, reload }: SponsorLocationsProps) {
  const [page, setPage] = useState(1);
  // The state tab picked: ALL_STATES, a state's code, or OTHER_STATES.
  const [stateTab, setStateTab] = useState(ALL_STATES);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<SponsorLocation | null>(null);
  // The location being made main.
  const [makingMainId, setMakingMainId] = useState<string | null>(null);
  // At the cap of locations added by hand; the found ones don't count. Removing one frees a place.
  const [limitReached, setLimitReached] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // The main location first; the rest oldest first, as they come.
  const ordered = useMemo(() => [...locations].sort((a, b) => Number(b.isMain) - Number(a.isMain)), [locations]);
  const count = locations.length === 1 ? "1 location" : `${locations.length} locations`;
  const tabs = useMemo(() => stateTabs(locations), [locations]);
  // Tabs only when the locations are in two states or more (All + one state would list the same thing twice).
  const showTabs = tabs.keys.length > 2;
  // A state whose last location was removed (or moved to another state) has no tab left: show them all.
  const activeTab = showTabs && tabs.keys.includes(stateTab) ? stateTab : ALL_STATES;
  // Forget it then, so it isn't picked again when that state comes back with a later fetch.
  if (stateTab !== activeTab) setStateTab(activeTab);
  const shown = useMemo(
    () => (activeTab === ALL_STATES ? ordered : ordered.filter((l) => locationStateKey(l) === activeTab)),
    [ordered, activeTab]
  );
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  // A removal (or a reload with fewer) can leave the page past the end: show the last one instead.
  const current = Math.min(page, pageCount);
  const from = (current - 1) * PAGE_SIZE;
  const pageLocations = shown.slice(from, from + PAGE_SIZE);

  // Another page replaces the list; back to the card's top so it isn't below the fold.
  function goToPage(next: number) {
    setPage(next);
    sectionRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  // Another state's locations, from their first page.
  function pickState(tab: string) {
    setStateTab(tab);
    setPage(1);
  }

  // A refused save: field errors for the form to show, or null when it was shown here instead.
  function refused(r: SponsorApiResult<unknown>): Record<string, string> | null {
    const message = r.message ?? "Couldn't save the location. Try again.";
    // Gone already (another tab), or a bad id: the list is out of date.
    if (r.status === 404 || r.errors?.some((e) => e.path === "locationId")) {
      toast.error(message);
      setEditingId(null);
      reload();
      return null;
    }
    // 409 is either the location cap or a duplicate address; only the message tells them apart.
    if (r.status === 409 && /maximum number/i.test(message)) {
      toast.error(message);
      setAdding(false);
      setLimitReached(true);
      return null;
    }
    if (r.status === 409) return { street: message };
    const fields: Record<string, string> = {};
    for (const err of r.errors ?? []) {
      const field = LOCATION_FIELDS[err.path];
      if (field && !fields[field]) fields[field] = err.message;
    }
    if (Object.keys(fields).length) return fields;
    // A 400 without a field is about the address: nothing to place it by, or not found on the map.
    if (r.status === 400) return { street: message };
    toast.error(message);
    return null;
  }

  async function add(fields: LocationFields, makeMain: boolean) {
    const r = await sponsorRequest<SponsorLocation>("POST", routes.api.sponsorLocations, {
      body: { ...newLocationInput(fields), ...(makeMain && { isMain: true as const }) },
    });
    if (!r.view) return refused(r);
    const added = r.view;
    setAdding(false);
    toast.success(`${locationLabel(added)} added`);
    // A new main location (asked for, or the account's first) changes the old main one and the Fetch button
    // too: the profile is loaded again, and the first page shows it.
    if (added.isMain) {
      setStateTab(ALL_STATES);
      setPage(1);
      reload();
      return null;
    }
    // It goes at the end of the list: open the last page, where it is. On a state's tab, that's the last page of
    // its own state's tab (it may be in another state, or the first location in a new one).
    if (activeTab === ALL_STATES) {
      setPage(Math.ceil((locations.length + 1) / PAGE_SIZE));
    } else {
      const tab = locationStateKey(added);
      setStateTab(tab);
      setPage(Math.ceil(((tabs.counts[tab] ?? 0) + 1) / PAGE_SIZE));
    }
    onChange((profile) => ({ ...profile, locations: [...profile.locations, added] }));
    return null;
  }

  // The previous main becomes a plain location in the same step, so the profile is loaded again.
  async function makeMain(location: SponsorLocation) {
    setMakingMainId(location.id);
    const r = await sponsorRequest<SponsorLocation>("PATCH", routes.api.sponsorLocation(location.id), {
      body: { isMain: true },
    });
    setMakingMainId(null);
    if (!r.view) {
      toast.error(r.message ?? "Couldn't change the main location. Try again.");
      if (r.status === 404) reload();
      return;
    }
    setPage(1);
    reload();
    toast.success(`${locationLabel(r.view)} is now your main location`);
  }

  async function update(location: SponsorLocation, fields: LocationFields) {
    const body = changedLocationInput(location, fields);
    if (Object.keys(body).length === 0) {
      setEditingId(null);
      return null;
    }
    const r = await sponsorRequest<SponsorLocation>("PATCH", routes.api.sponsorLocation(location.id), { body });
    if (!r.view) return refused(r);
    const saved = r.view;
    onChange((profile) => ({
      ...profile,
      // The main location's city also decides where a local business's next fetch searches.
      mainLocation: saved.isMain ? saved : profile.mainLocation,
      locations: profile.locations.map((l) => (l.id === saved.id ? saved : l)),
    }));
    setEditingId(null);
    toast.success(`${locationLabel(saved)} saved`);
    return null;
  }

  async function remove(location: SponsorLocation) {
    const r = await sponsorRequest<RemovedSponsorLocation>("DELETE", routes.api.sponsorLocation(location.id));
    if (!r.view) {
      toast.error(r.message ?? "Couldn't remove the location. Try again.");
      // Already removed elsewhere: show the list as it is now.
      if (r.status === 404) reload();
      return r.status === 404;
    }
    onChange((profile) => ({ ...profile, locations: profile.locations.filter((l) => l.id !== location.id) }));
    if (location.source === "MANUAL") setLimitReached(false);
    toast.success(`${locationLabel(location)} removed`);
    return true;
  }

  return (
    <section ref={sectionRef} aria-label="Sponsor locations" className={cn(PROFILE_CARD, "flex flex-col gap-4 scroll-mt-4")}>
      <div className="flex justify-between items-center gap-3 flex-wrap">
        <div>
          <h3 className={CARD_TITLE}>Sponsor locations</h3>
          <p className="text-sm text-[#a8a8a8] mt-[2px]">{count} · used as the center of your search radius</p>
        </div>
        <Button
          label="Add location"
          icon={<Plus className="size-4" strokeWidth={2.4} />}
          onClick={() => setAdding(true)}
          disabled={adding || limitReached}
          className={cn(SMALL_BUTTON, "bg-[#2a2148] border border-[#8b6dff] text-white font-bold")}
        />
      </div>

      {showTabs && (
        <Tabs
          tabs={tabs.keys}
          active={activeTab}
          onChange={pickState}
          labels={tabs.labels}
          counts={tabs.counts}
          className="flex-wrap gap-y-3"
        />
      )}

      {adding && <LocationForm offerMain={hasMain} onSave={add} onCancel={() => setAdding(false)} />}

      {pageLocations.map((location) =>
        editingId === location.id ? (
          <LocationForm
            key={location.id}
            initial={locationFields(location)}
            onSave={(fields) => update(location, fields)}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <LocationRow
            key={location.id}
            location={location}
            onEdit={() => setEditingId(location.id)}
            onMakeMain={() => makeMain(location)}
            busy={makingMainId === location.id}
            onRemove={() => setRemoving(location)}
          />
        )
      )}

      {pageCount > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <span className="text-xs text-white/80">
            {`Showing ${from + 1} to ${from + pageLocations.length} of ${shown.length} locations${
              activeTab === ALL_STATES ? "" : ` in ${tabs.labels[activeTab]}`
            }`}
          </span>
          <Pagination page={current} pageCount={pageCount} onChange={goToPage} />
        </div>
      )}

      {locations.length === 0 && (
        <p className="border-[1.5px] border-dashed border-[#333] rounded-[12px] p-6 text-center text-[15px] text-[#bdbdbd]">
          No locations yet. Add your main location (your headquarters or main branch) so we can find your other
          stores and show organizations near you.
        </p>
      )}

      <ConfirmModal
        isOpen={removing !== null}
        onClose={() => setRemoving(null)}
        title="Remove location"
        message={
          removing?.source === "AI"
            ? `Remove “${removing && locationLabel(removing)}”? It was found automatically; a later fetch may find it again.`
            : `Remove “${removing && locationLabel(removing)}” from your locations?`
        }
        confirmLabel="Remove"
        busyLabel="Removing…"
        destructive
        onConfirm={async () => (removing ? remove(removing) : true)}
      />
    </section>
  );
}
