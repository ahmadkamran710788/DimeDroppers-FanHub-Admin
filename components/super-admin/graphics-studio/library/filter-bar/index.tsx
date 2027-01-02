"use client";

import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import Pick from "@/components/super-admin/graphics-studio/pick";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";
import { Brands } from "@/utils/graphics-studio/brands";
import { Partner } from "@/utils/graphics-studio/partner";
import { Catalog } from "@/utils/graphics-studio/catalog";
import type { IconName } from "@/utils/graphics-studio/icons";
import { allPacks, allSpecialties, brandView, campaignLayouts, clearedFilters, fmtMenus, isFiltered, mixedView, optList, sports, statusNames, type LibraryState, type SizeKey } from "@/utils/graphics-studio/library";

type FilterKey = "role" | "goal" | "sport" | "service" | "pack" | "status";

// ".filters .pick" on phones.
const PICK = "max-w-full gs-max-680:min-h-[35px] gs-max-680:gap-[4px] gs-max-680:px-[9px] gs-max-680:text-[.827rem] gs-max-390:px-[6px]";

// "Open project" and "Export all 14" on phones.
const ACTION = "gs-max-680:min-h-[36px] gs-max-680:gap-[6px] gs-max-680:px-[10px] gs-max-680:text-[.875rem]";

interface FilterBarProps {
  count: number;
  // Campaigns: open a project ZIP, export every template as one developer kit, make a new template.
  onOpenProject: () => void;
  onExportAll: () => void;
  onNewTemplate: () => void;
}

// The dropdown filters under the categories, "Clear filters" and the number of templates found.
export default function FilterBar({ count, onOpenProject, onExportAll, onNewTemplate }: FilterBarProps) {
  const { lib, patchLib, templates, templateOptions } = useGraphicsStudio();
  const timing = lib.cat === "schedules" || ["2", "3", "4"].includes(lib.cat);

  // Choosing a partnership type resets the campaign filter; choosing a service type resets the specialty.
  const change = (id: FilterKey, v: string) => {
    const patch: Partial<LibraryState> = { [id]: v, limit: 24 };
    if (id === "role") {
      patch.goal = "all";
      if (mixedView(lib)) patch.cat = "all";
    }
    if (id === "service") patch.sport = "all";
    patchLib(patch);
  };
  const pick = (id: FilterKey, list: string[], title: string, aria: string, icon?: IconName) => (
    <Pick key={id} id={id} values={optList(list, title)} value={lib[id]} ariaLabel={aria} icon={icon} changed={lib[id] !== "all"} className={PICK} iconClassName="gs-max-680:hidden" onChange={(v) => change(id, v)} />
  );
  const format = (
    <Pick key="format" id="format" values={fmtMenus} value={lib.format} ariaLabel="Canvas format" icon={lib.format} className={PICK} iconClassName="gs-max-680:hidden" onChange={(v) => patchLib({ format: v as SizeKey, limit: 24 })} />
  );

  let filters;
  if (lib.tab === "campaigns") {
    const display = lib.display || "grid";
    // The sports the backend offers (and any a saved template has that it no longer lists).
    const sportNames = [...new Set([...(templateOptions?.sports ?? []).map((o) => o.value), ...(templates ?? []).map((t) => t.sport)])].sort();
    filters = [
      <StudioButton key="newTemplate" kind="btn" tone="primary" onClick={onNewTemplate} className={ACTION}>
        <Icon name="plus" size={18} />
        New template
      </StudioButton>,
      pick("status", statusNames, "All statuses", "Template status", "check"),
      pick("sport", sportNames, "All sports", "Campaign sport", "ball"),
      pick("pack", campaignLayouts, "All styles", "Campaign style", "layers"),
      <StudioButton key="openProject" kind="btn" onClick={onOpenProject} className={ACTION}>
        <Icon name="upload" size={18} />
        Open project
      </StudioButton>,
      <StudioButton key="allCampaigns" kind="btn" disabled={!templates?.length} onClick={onExportAll} className={ACTION}>
        <Icon name="download" size={18} />
        {"Export all " + (templates?.length ?? "")}
      </StudioButton>,
      // ".campaignLayout": cards as a grid or as rows.
      <div key="display" className="inline-flex items-center gap-[2px] rounded-[10px] border border-solid border-[#dee2e9] bg-white p-[2px]">
        {(["grid", "list"] as const).map((k) => (
          <StudioButton key={k} kind="iconbtn" title={k === "grid" ? "Grid view" : "List view"} aria-label={k === "grid" ? "Grid view" : "List view"} onClick={() => patchLib({ display: k })} className={cn("size-[32px] rounded-[7px] gs-max-680:size-[30px]", k === display && "bg-[#ecf1ff] text-[#2553ed]")}>
            <Icon name={k} />
          </StudioButton>
        ))}
      </div>,
    ];
  } else if (mixedView(lib)) {
    // Saved designs and Favorites hold all four collections: filter by collection, pack and sport or specialty.
    filters = [
      pick("role", ["Brands", "Partner Offers", "Campaigns", "Sports"], "All designs", "Template collection", "grid"),
      pick("pack", allPacks, "All packs", "Design pack", "layers"),
      pick("sport", allSpecialties, "Sports & specialties", "Sport or specialty"),
      lib.tab === "saved" ? (
        <StudioButton key="openProject" kind="btn" onClick={onOpenProject} className={ACTION}>
          <Icon name="upload" size={18} />
          Open project
        </StudioButton>
      ) : (
        lib.role !== "Campaigns" && format
      ),
    ];
  } else if (brandView(lib)) {
    // The specialties left by the chosen industry and service type; with one left there is nothing to pick.
    const subset = Brands.profiles.filter((q) => (lib.cat === "all" || q.industry === lib.cat) && (lib.service === "all" || q.service.includes(lib.service)));
    const offers = lib.tab === "offers";
    filters = [
      offers ? pick("role", Partner.channels, "All offer types", "Offer type", "tag") : pick("role", ["Sponsorship", "Affiliate"], "All partnerships", "Partnership type", "partners"),
      !offers && pick("goal", Brands.names.filter((_, i) => lib.role === "all" || Brands.audience[i] === lib.role), "All campaigns", "Campaign", "tag"),
      (subset.length > 1 || lib.sport !== "all") && pick("sport", subset.map((q) => q.specialty).sort(), lib.cat === "Restaurants" ? "All cuisines" : "All specialties", "Specialty or cuisine"),
      lib.cat === "Restaurants" && pick("service", Brands.services, "All service types", "Service type"),
      offers ? pick("pack", Partner.looks, "All layouts", "Banner layout", "layers") : pick("pack", Brands.looks, "All packs", "Design pack", "layers"),
      offers ? (
        <StudioButton key="openProject" kind="btn" onClick={onOpenProject} className={ACTION}>
          <Icon name="upload" size={18} />
          Open project
        </StudioButton>
      ) : (
        format
      ),
    ];
  } else {
    filters = [
      timing && (
        <Pick key="timing" id="timing" values={{ schedules: "All schedules", "2": "Daily", "3": "Weekly", "4": "Season" }} value={lib.cat} ariaLabel="Schedule type" icon="calendar" changed className={PICK} iconClassName="gs-max-680:hidden" onChange={(cat) => patchLib({ cat })} />
      ),
      pick("pack", Catalog.packs, "All packs", "Design pack", "layers"),
      pick("sport", sports, "All sports", "Sample sport", "ball"),
      format,
    ];
  }

  return (
    <div className="mt-[21px] mb-[22px] flex flex-wrap items-center gap-[10px] gs-max-815:my-[16px] gs-max-815:gap-[8px] gs-max-390:gap-[5px]">
      {filters}
      <StudioButton kind="plain" hidden={!isFiltered(lib)} onClick={() => patchLib(clearedFilters())}>
        <Icon name="close" size={15} />
        Clear filters
      </StudioButton>
      <span aria-live="polite" className="ml-auto text-[.875rem] text-[#626b7a] gs-max-815:text-[13px] gs-max-680:block gs-max-680:text-[.756rem]">
        <strong className="text-[#293142]">{count}</strong>
        {/* One piece of text, as in the original: split in two, the letters at the join are spaced differently. */}
        {` ${lib.tab === "saved" ? "design" : "template"}${count === 1 ? "" : "s"}`}
      </span>
    </div>
  );
}
