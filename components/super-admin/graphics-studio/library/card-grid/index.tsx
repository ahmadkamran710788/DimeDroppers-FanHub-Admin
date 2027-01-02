"use client";

import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import CampaignCard from "@/components/super-admin/graphics-studio/library/campaign-card";
import TemplateCard from "@/components/super-admin/graphics-studio/library/template-card";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";
import { clearedFilters, isCampaignItem, type CampaignItem, type LibraryEntry, type SizeKey } from "@/utils/graphics-studio/library";

// ".cards": how many cards fit in a row, by the chosen size and the window's width.
const GRID = "grid gap-x-[var(--card-gap)] gap-y-[30px] [align-items:start]";
const NARROW = "grid-cols-[repeat(5,minmax(0,1fr))] gs-max-1339:grid-cols-[repeat(4,minmax(0,1fr))] gs-max-1020:grid-cols-[repeat(3,minmax(0,1fr))] gs-max-680:grid-cols-[repeat(2,minmax(0,1fr))] gs-max-680:gap-y-[20px] gs-min-1720:grid-cols-[repeat(6,minmax(0,1fr))]";
const COLUMNS: Record<SizeKey, string> = {
  portrait: NARROW,
  square: NARROW,
  story: "grid-cols-[repeat(6,minmax(0,1fr))] gs-max-1339:grid-cols-[repeat(5,minmax(0,1fr))] gs-max-1020:grid-cols-[repeat(4,minmax(0,1fr))] gs-max-680:grid-cols-[repeat(2,minmax(0,1fr))] gs-max-680:gap-y-[20px]",
  wide: "grid-cols-[repeat(3,minmax(0,1fr))] gs-max-1020:grid-cols-[repeat(2,minmax(0,1fr))] gs-max-680:grid-cols-[1fr] gs-min-1720:grid-cols-[repeat(4,minmax(0,1fr))]",
};
// ".campaignGrid": the Campaigns tab, as a grid of 16:9 banners or as rows.
const CAMPAIGN_GRID = "grid-cols-[repeat(4,minmax(0,1fr))] gs-max-1180:grid-cols-[repeat(3,minmax(0,1fr))] gs-max-900:grid-cols-[repeat(2,minmax(0,1fr))] gs-max-680:gap-y-[20px] gs-max-570:grid-cols-[minmax(0,1fr)] gs-max-570:gap-y-[25px] gs-min-1740:grid-cols-[repeat(5,minmax(0,1fr))]";
const CAMPAIGN_LIST = "grid-cols-[minmax(0,1fr)] gap-0";
// ".cards.phones": the Partner Offers tab, a grid of phones (six in a row from 1500px).
const PHONES = "grid-cols-[repeat(5,minmax(0,1fr))] gap-x-[clamp(20px,2.2vw,34px)] gap-y-[34px] px-[2px] pt-[8px] pb-0 gs-max-1339:grid-cols-[repeat(4,minmax(0,1fr))] gs-max-1020:grid-cols-[repeat(3,minmax(0,1fr))] gs-max-760:gap-y-[23px] gs-max-680:grid-cols-[repeat(2,minmax(0,1fr))] gs-max-440:gap-x-[17px] gs-min-1500:grid-cols-[repeat(6,minmax(0,1fr))]";

interface CardGridProps {
  items: LibraryEntry[];
  onEditCampaign: (item: CampaignItem) => void;
  onCampaignOptions: (item: CampaignItem) => void;
  onNewTemplate: () => void;
}

// The library's cards: the first 24 that match (24 more per "Show more"), or "No matches". On the Campaigns
// tab, the backend's templates: a note while they load, the problem if they couldn't, or "No templates yet".
export default function CardGrid({ items, onEditCampaign, onCampaignOptions, onNewTemplate }: CardGridProps) {
  const { lib, libChanges, patchLib, openTab, saved, favorites, templates, templatesError, reloadTemplates } = useGraphicsStudio();
  const more = items.length - lib.limit;
  const campaigns = lib.tab === "campaigns", list = campaigns && lib.display === "list", personal = lib.tab === "saved";
  // Nothing to show: no saved designs yet, no favourites yet, or nothing matches the search and filters.
  const blank = personal && !saved.length, favs = lib.tab === "favorites" && !favorites.length;
  const waiting = campaigns && (templates === null || !!templatesError), none = campaigns && !waiting && !templates?.length;

  if (waiting)
    return (
      <section aria-label="Designs" aria-busy={!templatesError} className="px-[10px] py-[90px] text-center text-[#626b7a]">
        <Icon name={templatesError ? "close" : "layers"} size={42} />
        <h2 className="mt-[19px] mb-[9px] text-[1.35rem] leading-[1.26] font-bold tracking-[-.035em] text-[#141923]">{templatesError ? "Templates could not load" : "Loading templates…"}</h2>
        <p>{templatesError || "The campaign templates are on their way."}</p>
        {templatesError && (
          <StudioButton kind="btn" tone="primary" className="mt-[22px]" onClick={reloadTemplates}>
            Try again
          </StudioButton>
        )}
      </section>
    );

  return (
    <>
      <section aria-label="Designs" className={cn(GRID, campaigns ? (list ? CAMPAIGN_LIST : CAMPAIGN_GRID) : lib.tab === "offers" ? PHONES : personal ? NARROW : COLUMNS[lib.format])}>
        {items.length ? (
          // The original makes every card anew on each search, filter and "Show more", so a card far from the
          // window goes back to undrawn until it is scrolled near again. The count of those changes in the key
          // does the same here; a favourite heart doesn't redraw anything, as there.
          items.slice(0, lib.limit).map((item) =>
            isCampaignItem(item) ? (
              <CampaignCard key={libChanges + " " + item.id} item={item} ownTab={campaigns} list={list} onEdit={() => onEditCampaign(item)} onOptions={() => onCampaignOptions(item)} />
            ) : (
              <TemplateCard key={libChanges + " " + item.id} item={item} />
            ),
          )
        ) : (
          <div className="px-[10px] py-[90px] text-center text-[#626b7a] [grid-column:1/-1]">
            <Icon name={none ? "layers" : blank ? "folder" : favs ? "heart" : "search"} size={42} />
            <h2 className="mt-[19px] mb-[9px] text-[1.35rem] leading-[1.26] font-bold tracking-[-.035em] text-[#141923]">{none ? "No templates yet" : blank ? "No saved designs yet" : favs ? "Your favorites go here" : "No matches"}</h2>
            <p>{none ? "Make the first campaign template for sponsors." : blank ? "Save a graphic in the editor to return to it on this device." : favs ? "Use the heart on a template to keep it handy." : "Try a different search or clear the filters."}</p>
            <StudioButton kind="btn" tone="primary" className="mt-[22px]" onClick={() => (none ? onNewTemplate() : blank || favs ? openTab("templates") : patchLib(clearedFilters()))}>
              {none ? "New template" : blank || favs ? "Browse templates" : "Clear filters"}
            </StudioButton>
          </div>
        )}
      </section>
      <div className={cn(more > 0 && "mx-auto mt-[42px] mb-[10px] flex justify-center")}>
        {more > 0 && (
          <StudioButton kind="btn" onClick={() => patchLib({ limit: lib.limit + 24 })}>
            <Icon name="plus" size={18} />
            {`Show more (${more} left)`}
          </StudioButton>
        )}
      </div>
    </>
  );
}
