"use client";

import { useEffect, useLayoutEffect, useMemo } from "react";
import { useHelp } from "@/components/super-admin/graphics-studio/help";
import CardGrid from "@/components/super-admin/graphics-studio/library/card-grid";
import Categories from "@/components/super-admin/graphics-studio/library/categories";
import EndNote from "@/components/super-admin/graphics-studio/library/end-note";
import FilterBar from "@/components/super-admin/graphics-studio/library/filter-bar";
import LibraryHead from "@/components/super-admin/graphics-studio/library/library-head";
import Navbar from "@/components/super-admin/graphics-studio/library/navbar";
import { useCampaignLibrary } from "@/components/super-admin/graphics-studio/library/use-campaign-library";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { make as makeCampaign } from "@/utils/graphics-studio/campaigns";
import { campaignItems, favoriteItem, filterItems, templateItems, type CampaignItem, type LibraryEntry } from "@/utils/graphics-studio/library";

// The studio's library: the top bar and, for the open tab, the heading, search, filters and template cards.
export default function Library() {
  const { lib, patchLib, getKit, campaignKit, saved, savedCampaigns, favorites, openCampaign, libScroll } = useGraphicsStudio();
  const campaigns = useCampaignLibrary();
  const help = useHelp(campaigns.openProject);
  const { tab, format, cat, q } = lib;

  // What the tab lists before filtering: its templates (at the chosen size, or with the active brand kit for
  // campaigns), the designs saved in this browser (newest first), or the favourites in the order they were added.
  const list = useMemo<LibraryEntry[]>(() => {
    if (tab === "campaigns") return campaignItems(campaignKit);
    if (tab === "saved") return [...saved, ...savedCampaigns.map((s) => ({ id: "campaign-" + s.id, campaign: s.d, thumb: s.thumb, updated: s.updated }))].sort((x, y) => (y.updated || 0) - (x.updated || 0));
    if (tab === "favorites") return favorites.map((id) => favoriteItem(id, format, getKit, campaignKit)).filter((item): item is LibraryEntry => !!item);
    return templateItems({ tab, format } as Parameters<typeof templateItems>[0]);
  }, [tab, format, campaignKit, saved, savedCampaigns, favorites, getKit]);
  const items = useMemo(() => filterItems(list, lib, getKit), [list, lib, getKit]);

  // A card opens the campaign editor: on the saved copy for a saved campaign, else on a fresh copy of the
  // template. On the Campaigns tab the address names the template, so the link can be shared.
  const editCampaign = (item: CampaignItem) => {
    const key = item.id.slice(9), copy = savedCampaigns.find((s) => s.id === key);
    if (tab === "campaigns") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("template", item.id);
        window.history.replaceState(null, "", url.href);
      } catch {}
    }
    openCampaign(copy ? { design: copy.d, savedId: copy.id } : { design: makeCampaign(key, campaignKit) });
  };

  // The address follows the open tab (?tab=sports), so a copied link opens the same one.
  useEffect(() => {
    try {
      const url = new URL(window.location.href), params = url.searchParams;
      params.delete("template");
      params.delete("category");
      if (tab === "templates") params.delete("tab");
      else params.set("tab", tab);
      if (tab === "campaigns" && cat !== "all") params.set("category", cat);
      window.history.replaceState(null, "", url.href);
    } catch {}
  }, [tab, cat]);

  // Back from an editor, the library is where it was left.
  useLayoutEffect(() => {
    window.scrollTo(0, libScroll.current);
  }, [libScroll]);

  // "/" jumps to the search; Escape clears it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("dialog")) return;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (!typing && e.key === "/") {
        e.preventDefault();
        document.getElementById("search")?.focus();
      }
      if (e.key === "Escape" && q) {
        patchLib({ q: "" });
        document.getElementById("search")?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [q, patchLib]);

  return (
    <>
      <Navbar onHelp={help} />
      <main className="mx-auto max-w-[1960px] px-[var(--gutter)] pt-[36px] pb-[44px] gs-max-815:pt-[24px] gs-max-680:pt-[21px]">
        <LibraryHead />
        <Categories />
        <FilterBar count={items.length} onOpenProject={campaigns.openProject} onExportAll={campaigns.exportAll} />
        <CardGrid items={items} onEditCampaign={editCampaign} onCampaignOptions={(item) => campaigns.options(item.id.slice(9))} />
        <EndNote onOpenProject={campaigns.openProject} onHelp={help} />
      </main>
    </>
  );
}
