"use client";

import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";
import Loader from "@/components/common/loader";
import { HINT, HINT_LINK } from "@/components/sponsor/styles";
import { LABEL } from "@/components/sponsor/affiliate-program/styles";

// The "Any organization" card: the pane searches every organization by name instead of one store's nearby ones.
export const ANY_ORG = "ANY";

export interface StoreCardItem {
  id: string;
  label: string;
  // A muted second line: the store's city, or a warning.
  hint?: string;
  // Shown, but can't be ticked or opened (a store switched off since); a ticked one can still be unticked.
  disabled?: boolean;
  warn?: boolean;
  // Under a ticked store: how its nearby organizations stand ("171 within 25 mi · 2 picked").
  status?: string;
}

interface StoreCardsProps {
  items: StoreCardItem[];
  loading: boolean;
  // The ticked stores (sponsorLocationIds).
  value: string[];
  onChange: (value: string[]) => void;
  max: number;
  error?: string;
  // The card whose organizations the pane shows: a store id, ANY_ORG, or null.
  active: string | null;
  onActivate: (id: string) => void;
  // The pane the cards drive, for aria-controls.
  paneId: string;
}

const CARD = "rounded-[12px] border transition-colors";
const IDLE = "border-[#2a2a2a] bg-[#0b0b0b] hover:border-[#3a3a3a]";
// The card whose organizations are on the right.
const ACTIVE = "border-[#6a4be6] ring-1 ring-[#6a4be6] bg-[#6a4be6]/10";

// The offer form's stores as cards, left of the organizations pane. The box ticks a store for the offer; clicking
// the card ticks it too and opens its nearby organizations on the right, with a violet border on the open one. The
// last card opens a search of every organization, for one not near a store.
export default function StoreCards({
  items,
  loading,
  value,
  onChange,
  max,
  error,
  active,
  onActivate,
  paneId,
}: StoreCardsProps) {
  const full = value.length >= max;

  function tick(id: string, on: boolean) {
    onChange(on ? [...value, id] : value.filter((v) => v !== id));
    if (on) onActivate(id);
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className={LABEL}>Stores</p>
        {items.length > 0 && (
          <p className="text-[13px] text-[#a8a8a8]">
            {value.length} of up to {max} picked
          </p>
        )}
      </div>
      {loading ? (
        <Loader size="sm" className="justify-start py-2" />
      ) : items.length === 0 ? (
        <p className={HINT}>
          No store takes part yet. Switch one on in{" "}
          <Link href={routes.ui.sponsor.affiliateStores} className={HINT_LINK}>
            Stores
          </Link>
          .
        </p>
      ) : (
        <div className="flex flex-col gap-2 xl:max-h-[452px] xl:overflow-y-auto xl:pr-1">
          {items.map((item) => {
            const checked = value.includes(item.id);
            const isActive = active === item.id;
            // A switched-off store can't be opened; an unticked one can't be ticked once the offer is full.
            const closed = Boolean(item.disabled) || (!checked && full);
            return (
              <div key={item.id} className={cn(CARD, "flex items-start gap-1 pl-1.5 pr-3", isActive ? ACTIVE : IDLE)}>
                <Button
                  id={`offer-store-${item.id}`}
                  size="icon"
                  icon={<Checkbox variant="violet" checked={checked} />}
                  role="checkbox"
                  aria-checked={checked}
                  aria-label={item.label}
                  onClick={() => tick(item.id, !checked)}
                  disabled={!checked && closed}
                  className="mt-1.5 size-10 shrink-0 bg-transparent backdrop-blur-none"
                />
                {/* A clickable card body, not an action button: it opens this store's organizations on the right. */}
                <button
                  type="button"
                  onClick={() => (checked ? onActivate(item.id) : tick(item.id, true))}
                  disabled={closed}
                  aria-pressed={isActive}
                  aria-controls={paneId}
                  className="flex min-w-0 flex-1 items-center gap-2 py-3 text-left disabled:cursor-default"
                >
                  <span className={cn("flex min-w-0 flex-1 flex-col gap-0.5", closed && !checked && "opacity-60")}>
                    <span className="text-[15px] leading-snug text-[#e5e5e5]">{item.label}</span>
                    {item.hint && (
                      <span className={cn("text-[13px]", item.warn ? "text-[#ffc999]" : "text-[#a8a8a8]")}>
                        {item.hint}
                      </span>
                    )}
                    {checked && item.status && <span className="text-[13px] text-[#c9b8ff]">{item.status}</span>}
                  </span>
                  {isActive && <ChevronRight className="hidden size-5 shrink-0 text-[#c9b8ff] xl:block" />}
                </button>
              </div>
            );
          })}
        </div>
      )}
      {/* A clickable card, not an action button: it turns the pane into a search of every organization. */}
      <button
        type="button"
        onClick={() => onActivate(ANY_ORG)}
        aria-pressed={active === ANY_ORG}
        aria-controls={paneId}
        className={cn(CARD, "flex items-center gap-3 px-4 py-3 text-left", active === ANY_ORG ? ACTIVE : IDLE)}
      >
        <Search className="size-5 shrink-0 text-[#c9b8ff]" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] leading-snug text-[#e5e5e5]">Any organization</span>
          <span className="text-[13px] text-[#a8a8a8]">Not near a store? Search them all by name or city.</span>
        </span>
        {active === ANY_ORG && <ChevronRight className="hidden size-5 shrink-0 text-[#c9b8ff] xl:block" />}
      </button>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
