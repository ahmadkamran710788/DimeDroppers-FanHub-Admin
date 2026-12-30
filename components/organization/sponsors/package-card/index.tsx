"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Toggle from "@/components/common/toggle";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { cn } from "@/utils/cn";
import { plural } from "@/utils/helper";
import type { PackageSlot, SponsorPackage } from "@/utils/types/sponsor-packages";

// Switching a package on or off, its price, its description and which placements it holds are set by Dime: the
// organisation can't change them through the API yet (FANHUB_ORG_PANEL_AUTH_SPONSOR_PACKAGES_INTEGRATION.md).
export const comingSoon = () => toast("Coming soon.");

// How many placements a card lists before "Show All N".
const SHOWN = 5;

const NAME = "font-display font-extrabold text-[28px] leading-9 uppercase";
const MUTED = "text-sm leading-5 opacity-70";

// A placement as the card lists it: "Schedule · Pre Game" when the package holds the same placement in more than
// one phase, else just "Predictions".
const slotLabel = (slot: PackageSlot, slots: PackageSlot[]) =>
  slots.filter((s) => s.name === slot.name).length > 1 ? `${slot.name} · ${slot.categoryLabel}` : slot.name;

// "21 games · $525.00 in total", or why sponsors can't buy it right now.
const totalLine = (pkg: SponsorPackage, games: number) =>
  !pkg.isAvailable && pkg.unavailableReason !== "TAKEN" && pkg.unavailableMessage
    ? pkg.unavailableMessage
    : `${plural(games, "game")} · ${formatCents(pkg.slotValueTotalCents * games, pkg.currency)} in total`;

// "For Sale" and its switch (Figma 1510:15438).
function ForSale({ pkg }: { pkg: SponsorPackage }) {
  return (
    <div className="flex items-center gap-4">
      <p className="flex-1 min-w-0 text-base font-medium leading-6">For Sale</p>
      <Toggle ariaLabel={`${pkg.name} for sale`} checked onChange={comingSoon} />
    </div>
  );
}

// The package's name in 28/36 capitals with its purpose under it.
function Name({ pkg }: { pkg: SponsorPackage }) {
  return (
    <div className="flex flex-col gap-1 break-words">
      <h3 className={NAME}>{pkg.name}</h3>
      <p className={MUTED}>{pkg.purpose}</p>
    </div>
  );
}

interface PackageCardProps {
  pkg: SponsorPackage;
  games: number;
  // "Max price per sponsor: no max" or the saved max.
  maxPriceCents: number | null;
  onEdit: () => void;
  className?: string;
}

// A package sponsors can see (Figma 1510:15437): For Sale, the name, the price of one game in 48/56 and the total,
// what's included (five, then "Show All N"), the max price per sponsor and Edit Package, pinned to the bottom.
export function PackageCard({ pkg, games, maxPriceCents, onEdit, className }: PackageCardProps) {
  const [all, setAll] = useState(false);
  const shown = all ? pkg.slots : pkg.slots.slice(0, SHOWN);
  return (
    <article className={cn("rounded-[8px] border border-[#ffffff1f] bg-[#ffffff0a] p-6 flex flex-col gap-6 min-w-0 text-white", className)}>
      <ForSale pkg={pkg} />
      <Name pkg={pkg} />
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 whitespace-nowrap max-sm:flex-wrap max-sm:gap-y-0">
          <p className="font-display font-extrabold text-[48px] leading-[56px] uppercase">{formatCents(pkg.slotValueTotalCents, pkg.currency)}</p>
          <p className={MUTED}>per game</p>
        </div>
        <p className={MUTED}>{totalLine(pkg, games)}</p>
      </div>
      {/* Grows, so the max price and Edit Package sit at the bottom of a stretched card. */}
      <div className="flex-1 flex flex-col items-start gap-3">
        <p className="text-base font-medium leading-6">{`Included (${pkg.slots.length})`}</p>
        {shown.map((slot) => (
          <div key={`${slot.catalogKey}-${slot.category}`} className="w-full flex items-center gap-2">
            <Image src="/icons/icon-check-white-18.svg" alt="" width={18} height={18} className="shrink-0" />
            <p className="flex-1 min-w-0 text-sm leading-5 break-words">{slotLabel(slot, pkg.slots)}</p>
          </div>
        ))}
        {pkg.slots.length > SHOWN && (
          <Button
            variant="text"
            label={all ? "Show Less" : `Show All ${pkg.slots.length}`}
            onClick={() => setAll((v) => !v)}
            className="min-w-0 text-white text-base font-medium leading-6 underline hover:opacity-80"
          />
        )}
      </div>
      <div className="flex flex-col gap-4">
        <p className={MUTED}>{`Max price per sponsor: ${maxPriceCents === null ? "no max" : formatCents(maxPriceCents, pkg.currency)}`}</p>
        <Button variant="glass" label="Edit Package" fullWidth className="px-6" onClick={onEdit} />
      </div>
    </article>
  );
}

interface OffPackageCardProps {
  pkg: SponsorPackage;
  onAdd: () => void;
  className?: string;
}

// A package the organisation has switched off (every placement off, NO_SLOTS) (Figma 1510:15479): a dashed outline
// with a plus, the name, what it is and "Sponsors don't see this package.", and Add Package.
export function OffPackageCard({ pkg, onAdd, className }: OffPackageCardProps) {
  return (
    <article
      className={cn(
        "rounded-[8px] border border-dashed border-[#ffffff4f] p-6 flex flex-col items-center justify-center gap-6 min-w-0 text-white",
        className
      )}
    >
      <span className="size-16 shrink-0 rounded-[32px] bg-[#ffffff1f] flex items-center justify-center">
        <Image src="/icons/icon-plus-24.svg" alt="" width={24} height={24} />
      </span>
      <div className="w-full flex flex-col gap-2 text-center break-words">
        <h3 className={NAME}>{pkg.name}</h3>
        <p className={MUTED}>{[pkg.purpose, pkg.slotCount > 0 && plural(pkg.slotCount, "placement")].filter(Boolean).join(" · ")}</p>
        <p className={MUTED}>Sponsors don’t see this package.</p>
      </div>
      <Button variant="glass" label="Add Package" className="px-6" onClick={onAdd} />
    </article>
  );
}

interface EditPackageCardProps {
  pkg: SponsorPackage;
  games: number;
  // The "Max price per sponsor" field, when the max can be set.
  maxPriceField: ReactNode;
  saving: boolean;
  onCancel: () => void;
  onSave: () => void;
  className?: string;
}

// A field's 16/24 label over its box.
function Field({ label, aside, children }: { label: string; aside?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4">
        <p className="flex-1 min-w-0 text-base font-medium leading-6">{label}</p>
        {aside && <p className="shrink-0 min-w-[47px] text-sm leading-5 opacity-60 text-right">{aside}</p>}
      </div>
      {children}
    </div>
  );
}

// Edit Package (Figma 1510:15929): the card turns into its form in place. The max price per sponsor is saved; the
// switch, price, description and placements show what Dime set, and answer "Coming soon" until the API lets the
// organisation change them.
export function EditPackageCard({ pkg, games, maxPriceField, saving, onCancel, onSave, className }: EditPackageCardProps) {
  return (
    <article className={cn("rounded-[8px] border border-[#ffffff99] bg-[#ffffff14] p-6 flex flex-col gap-6 min-w-0 text-white", className)}>
      <ForSale pkg={pkg} />
      <Name pkg={pkg} />

      <Field label="Price per game *">
        {/* A clickable box, not an input: the price is the sum of the placements' values, set by Dime. */}
        <button
          type="button"
          onClick={comingSoon}
          aria-label={`Price per game ${formatCents(pkg.slotValueTotalCents, pkg.currency)}`}
          className="w-full rounded-[8px] bg-white px-4 py-2 flex items-center gap-2 font-display font-extrabold text-[48px] leading-[56px] uppercase text-midnight-navy whitespace-nowrap text-left"
        >
          <span className="w-[22px] shrink-0 opacity-50">$</span>
          <span>{(pkg.slotValueTotalCents / 100).toFixed(2)}</span>
        </button>
        <p className={MUTED}>{totalLine(pkg, games)}</p>
      </Field>

      <Field label="Description *" aside={`${pkg.description.length}/250`}>
        {/* A clickable box, not a textarea: Dime writes each package's description. */}
        <button
          type="button"
          onClick={comingSoon}
          className="w-full h-[120px] flex items-start rounded-[8px] border-2 border-[#0b1c2d1c] bg-white px-4 py-3 shadow-[inset_0px_1px_0px_0px_#ffffff29] text-left text-base font-medium leading-6 text-midnight-navy overflow-hidden"
        >
          <span className="line-clamp-4 break-words">{pkg.description}</span>
        </button>
      </Field>

      <div className="flex flex-col items-start gap-2">
        <p className="text-base font-medium leading-6">{`Included (${pkg.slots.length})`}</p>
        {pkg.slots.map((slot) => (
          <div key={`${slot.catalogKey}-${slot.category}`} className="w-full flex items-center gap-2">
            <Button variant="text" size="icon" aria-label={`Move ${slot.name}`} onClick={comingSoon} className="size-6 shrink-0 rounded-none cursor-grab" icon={<Image src="/icons/icon-drag-24.svg" alt="" width={24} height={24} />} />
            <div className="flex-1 min-w-0 rounded-[8px] border border-[#ffffff1f] bg-[#ffffff0f] px-3 py-2 flex items-center gap-2">
              <div className="flex-1 min-w-0 flex flex-col gap-1 break-words">
                <p className="text-sm leading-5">{slot.name}</p>
                <p className="text-xs leading-[19px] opacity-60">{`${slot.categoryLabel} · ${formatCents(slot.unitValueCents, pkg.currency)} per game`}</p>
              </div>
              <Button variant="text" size="icon" aria-label={`Remove ${slot.name}`} onClick={comingSoon} className="size-6 shrink-0 rounded-none" icon={<Image src="/icons/icon-trash-red-24.svg" alt="" width={24} height={24} />} />
            </div>
          </div>
        ))}
        <Button variant="glass" label="+ Add Placement" fullWidth className="h-10 px-6" onClick={comingSoon} />
      </div>

      {maxPriceField}

      <div className="flex flex-wrap items-start justify-end gap-4">
        <Button variant="glass" label="Cancel" className="w-[119px] px-6" onClick={onCancel} disabled={saving} />
        <Button variant="cta" label={saving ? "Saving…" : "Save Package"} onClick={onSave} disabled={saving} />
      </div>
    </article>
  );
}
