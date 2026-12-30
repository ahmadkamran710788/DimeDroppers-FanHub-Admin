"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import FilterDropdown from "@/components/common/filter-dropdown";
import Loader from "@/components/common/loader";
import { orgKindOf, useAuth } from "@/context/auth";
import OfferedAssets from "@/components/organization/sponsors/offered-assets";
import { EditPackageCard, OffPackageCard, PackageCard } from "@/components/organization/sponsors/package-card";
import MaxPriceField from "@/components/organization/sponsors/package-splits/max-price-field";
import { maxPricesSchema } from "@/components/organization/sponsors/package-splits/schema";
import { usePackageSplits } from "@/components/organization/sponsors/package-splits/use-package-splits";
import { sponsorRequest } from "@/components/sponsor/sponsor-api";
import { backendFetch } from "@/utils/api-call";
import { parseMoney } from "@/utils/helper";
import { routes } from "@/utils/routes";
import { validateAndSetErrors } from "@/utils/validation";
import type { PackageTier, SponsorEventOption, SponsorPackages, UnavailableReason } from "@/utils/types/sponsor-packages";

const EVENT_REASONS: Record<UnavailableReason, string> = {
  NO_SLOTS: "no slots switched on",
  NO_TEAMS: "no teams yet",
  NO_GAMES: "no upcoming games",
  NO_UPCOMING_GAMES: "no upcoming games",
  EVENT_ENDED: "ended",
  TOURNAMENT_INCOMPLETE: "format not set",
  TAKEN: "taken by a sponsor",
  FULL: "all sponsor spots taken",
};

// GET /org/sponsor-packages/events answers the events as the whole `data` list.
async function loadEvents(): Promise<SponsorEventOption[] | null> {
  try {
    const res = await backendFetch(routes.api.orgSponsorEvents, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    return Array.isArray(json?.data) ? (json.data as SponsorEventOption[]) : null;
  } catch {
    return null;
  }
}

// A saved max as the field shows it: "500", "499.5"; empty for none.
const maxText = (cents: number | null) => (cents === null ? "" : String(cents / 100));

// "What Sponsors Can Buy" (Figma 16.2, 1510:15490): the three packages as pricing cards, priced exactly as sponsors
// see them (GET /org/sponsor-packages/packages), and the physical assets for sale. A package with every placement
// switched off shows as an outline whose Add Package opens Inventory, where placements are switched on. Edit Package
// opens the card's form (1510:16118), which saves the max price per sponsor (GET / PUT /org/sponsor-packages/splits):
// the package's games are then cut into parts sold to one sponsor each. A tournament picks one of its events first.
export default function PackagesPreview() {
  const router = useRouter();
  const { org } = useAuth();
  const kind = orgKindOf(org);
  const isTournament = kind === "tournament";
  const [events, setEvents] = useState<SponsorEventOption[] | null>(null);
  const [eventId, setEventId] = useState("");
  const [loaded, setLoaded] = useState<{ key: string; view?: SponsorPackages; error?: string } | null>(null);
  // Bumped after a max price is saved, so the cards show the new max and parts.
  const [reloads, setReloads] = useState(0);
  // The package being edited, with the max price typed into its form.
  const [editing, setEditing] = useState<{ key: string; tier: PackageTier; max: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isTournament) return;
    loadEvents().then((items) => {
      setEvents(items ?? []);
      // Start on the first event sponsors can buy, else the first one.
      const first = items?.find((e) => e.isOffered) ?? items?.[0];
      if (first) setEventId(first.id);
    });
  }, [isTournament]);

  // Nothing loads until the org type is known, and for a tournament until an event is picked.
  const key = kind === null ? "" : isTournament ? eventId : "school";
  const packagesKey = key ? `${key}|${reloads}` : "";
  useEffect(() => {
    if (!packagesKey) return;
    let cancelled = false;
    sponsorRequest<SponsorPackages>("GET", routes.api.orgSponsorPackages, {
      params: isTournament ? { eventId: key } : undefined,
    }).then((r) => {
      if (!cancelled) setLoaded({ key: packagesKey, view: r.view, error: r.view ? undefined : r.message });
    });
    return () => {
      cancelled = true;
    };
  }, [packagesKey, key, isTournament]);

  const splits = usePackageSplits(key, isTournament ? eventId : undefined);
  const settingOf = (tier: PackageTier) => splits.view?.packages.find((s) => s.tier === tier);
  // The previous scope's packages stay up while the next ones load after a save, so the cards don't jump.
  const current = loaded && (loaded.key === packagesKey || loaded.key.startsWith(`${key}|`)) ? loaded : null;
  const view = current?.view;
  const event = events?.find((e) => e.id === eventId);
  const games = view?.priceBasis.quantity ?? 0;
  const edit = editing?.key === key ? editing : null;

  function startEdit(tier: PackageTier) {
    setEditing({ key, tier, max: maxText(settingOf(tier)?.maxPriceCents ?? null) });
    setErrors({});
  }

  function cancelEdit() {
    setEditing(null);
    setErrors({});
  }

  async function savePackage() {
    const settings = splits.view;
    if (!edit) return;
    const setting = settingOf(edit.tier);
    // Nothing the API saves has changed: close the form.
    if (!settings || !setting || edit.max.trim() === maxText(setting.maxPriceCents)) return cancelEdit();
    const { maxPriceCentsMin, maxPriceCentsMax } = settings.limits;
    const schema = maxPricesSchema([edit.tier], maxPriceCentsMin, maxPriceCentsMax);
    if (!(await validateAndSetErrors(schema, { [edit.tier]: edit.max }, setErrors))) return;
    const text = edit.max.trim();
    const ok = await splits.save([{ tier: edit.tier, maxPriceCents: text ? Math.round(parseMoney(text) * 100) : null }]);
    if (!ok) return;
    cancelEdit();
    setReloads((n) => n + 1);
  }

  const eventPicker = isTournament && events && events.length > 0 && (
    <FilterDropdown
      label="Select event"
      icon={<CalendarDays className="w-5 h-5" strokeWidth={1.5} />}
      options={events.map((e) => ({
        label: `${e.name?.trim() || "Untitled event"}${e.isOffered ? "" : ` (${e.unavailableReason ? EVENT_REASONS[e.unavailableReason] : "not offered"})`}`,
        value: e.id,
      }))}
      value={eventId}
      onChange={(id) => {
        if (!id) return;
        setEventId(id);
        cancelEdit();
      }}
      clearable={false}
      align="right"
      fullOnPhone
    />
  );

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-[8px] p-6 flex flex-col gap-6 isolate bg-surface-06 min-w-0 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 flex flex-col gap-2 min-w-0">
            <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase">Packages</h2>
            <p className="text-sm leading-5 opacity-70">
              Turn on the packages you want to sell, then set the price and what’s included. Sponsors only see the
              packages that are on.
            </p>
          </div>
          {eventPicker}
        </div>

        {isTournament && events?.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/60">
            None of your events sell sponsor packages yet. Set an event&apos;s format in Inventory first.
          </p>
        ) : !current ? (
          <Loader />
        ) : !view ? (
          <p className="py-8 text-center text-sm text-white/60">
            {isTournament && event && !event.isOffered
              ? `Sponsors can't buy packages for this event yet: ${event.unavailableReason ? EVENT_REASONS[event.unavailableReason] : "it isn't offered"}.`
              : (current.error ?? "Packages are not available yet.")}
          </p>
        ) : view.packages.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/60">Packages are not available yet.</p>
        ) : (
          // Figma 1510:15928: three cards 24px apart, stretched to the tallest. The card being edited spans a second,
          // flexible row, so it grows (1510:16118) while the others keep the height they had.
          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-[auto_1fr] gap-6 md:gap-y-0 items-stretch">
            {view.packages.map((p) => {
              const setting = settingOf(p.tier);
              if (p.unavailableReason === "NO_SLOTS")
                return <OffPackageCard key={p.tier} pkg={p} onAdd={() => router.push(routes.ui.inventory)} className="md:row-start-1" />;
              if (edit?.tier === p.tier)
                return (
                  <EditPackageCard
                    key={p.tier}
                    pkg={p}
                    games={games}
                    saving={splits.saving}
                    onCancel={cancelEdit}
                    onSave={savePackage}
                    // Rows 1 and 2, in its own column: every card is placed in row 1 in source order.
                    className="md:[grid-row:1/span_2]"
                    maxPriceField={
                      setting &&
                      splits.view && (
                        <MaxPriceField
                          setting={setting}
                          currency={splits.view.currency}
                          value={edit.max}
                          onChange={(text) => {
                            setEditing({ ...edit, max: text });
                            if (errors[p.tier]) setErrors({});
                          }}
                          error={errors[p.tier]}
                          disabled={splits.saving}
                        />
                      )
                    }
                  />
                );
              return (
                <PackageCard
                  key={p.tier}
                  pkg={p}
                  games={games}
                  maxPriceCents={setting?.maxPriceCents ?? p.maxPriceCents}
                  onEdit={() => startEdit(p.tier)}
                  className="md:row-start-1"
                />
              );
            })}
          </div>
        )}
      </section>

      {view && <OfferedAssets assets={view.physicalAssets} />}
    </div>
  );
}
