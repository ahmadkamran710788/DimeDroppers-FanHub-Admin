"use client";

import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import Pick from "@/components/super-admin/graphics-studio/pick";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";
import { brandView, campaignCategories, catBtns, extraIndustries, mainCats, mixedView, optList } from "@/utils/graphics-studio/library";

// ".categories .pill" and ".categories .pick" at the widths where the row gets tight.
const TIGHT = "gs-1101-1390:gap-[5px] gs-1101-1390:px-[10px] gs-1101-1390:text-[.834rem] gs-816-1100:gap-[6px]";

// The row of category buttons under the heading: industries for Brands (with the rest in "More industries"),
// kinds of post for Sports, the four groups for Campaigns.
export default function Categories() {
  const { lib, patchLib } = useGraphicsStudio();
  const brands = brandView(lib), mixed = mixedView(lib);
  // The campaign groups show on the Campaigns tab, and on Saved designs or Favorites once "Campaigns" is the
  // chosen collection; otherwise those two tabs have no category row.
  const campaignFilters = lib.tab === "campaigns" || (mixed && lib.role === "Campaigns");
  const timing = lib.cat === "schedules" || ["2", "3", "4"].includes(lib.cat);
  const extra = extraIndustries.includes(lib.cat);

  // A new category starts from the first 24 cards; on Brands it also clears the specialty and service filters.
  const choose = (cat: string) => patchLib({ cat, limit: 24, ...(brands ? { service: "all", sport: "all" } : {}) });

  return (
    <div hidden={mixed && !campaignFilters} className="flex flex-wrap items-center gap-[9px] border-b border-solid border-[#dee2e9] pb-[24px] gs-1101-1390:gap-[6px] gs-max-1100:gap-[7px] gs-max-1020:pb-[19px] gs-max-815:mx-[calc(var(--gutter)*-1)] gs-max-815:flex-nowrap gs-max-815:overflow-x-auto gs-max-815:px-[var(--gutter)] gs-max-815:pb-[16px] gs-max-815:[scrollbar-width:none] gs-max-815:[&::-webkit-scrollbar]:hidden">
      {(campaignFilters ? campaignCategories : brands ? mainCats : catBtns).map(([key, title, icon]) => {
        const on = key === lib.cat || (key === "schedules" && timing);
        return (
          <StudioButton key={key} kind="pill" active={on} aria-pressed={on} onClick={() => choose(key)} className={cn(TIGHT, "gs-max-1100:px-[13px] gs-max-1020:min-h-[37px] gs-max-815:flex-none gs-max-390:text-[.82rem]")}>
            <Icon name={icon} size={18} className={cn("gs-1101-1210:hidden", on ? "text-white" : "text-[#454e60]")} />
            {title}
          </StudioButton>
        );
      })}
      {brands && (
        <Pick
          id="industry"
          values={optList(extraIndustries, "More industries")}
          value={extra ? lib.cat : "all"}
          ariaLabel="More industries"
          changed={extra}
          changedClassName="border-[#181e2a] bg-[#181e2a] text-white"
          className={cn(TIGHT, "min-h-[41px] shrink-0 rounded-[28px] gs-816-1100:px-[13px] gs-max-815:min-h-[37px]")}
          onChange={(cat) => patchLib({ cat, service: "all", sport: "all", limit: 24 })}
        />
      )}
    </div>
  );
}
