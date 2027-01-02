"use client";

import { useRef } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { brandView } from "@/utils/graphics-studio/library";

// The library's heading for the open tab, and the search box.
export default function LibraryHead() {
  const { lib, patchLib, getKit } = useGraphicsStudio();
  const input = useRef<HTMLInputElement>(null);
  const personal = lib.tab === "saved", offers = lib.tab === "offers", campaigns = lib.tab === "campaigns", brands = brandView(lib);
  const sponsor = getKit("brand");

  const title = personal ? "Saved designs" : lib.tab === "favorites" ? "Favorites" : offers ? "Partner Offers" : campaigns ? "Campaign templates" : brands ? "Brand templates" : "Sports templates";
  const subhead = campaigns
    ? "Create a Fan Hub activity, set rewards, then publish it for sponsors to brand and run."
    : offers
      ? "Choose a mobile offer, customize it and preview the claim experience."
      : brands
        ? "Create sponsorship graphics and affiliate offers for your business."
        : lib.tab === "sports"
          ? sponsor
            ? sponsor.brand.school + " appears as sponsor where no other sponsor is set."
            : "Select a school identity or use a saved brand as a sponsor."
          : personal
            ? "Designs saved in this browser. Open a project to bring in another copy."
            : "Your favorite graphics, offers and campaigns.";

  return (
    <div className="mb-[26px] flex items-center justify-between gap-[16px] gs-max-815:mb-[19px] gs-max-680:flex-col gs-max-680:items-stretch gs-max-680:gap-[15px]">
      <div>
        <h1 className="text-[length:clamp(1.8rem,2.4vw,2.375rem)] leading-[1.17] font-bold tracking-[-.049em]">{title}</h1>
        <p className="mt-[6px] text-[.925rem] text-[#5e6879] gs-max-815:text-[.861rem] gs-max-680:max-w-[410px]">{subhead}</p>
      </div>
      <div className="relative flex w-[clamp(270px,29vw,428px)] items-center text-[#717987] gs-max-680:w-full">
        <Icon name="search" size={20} className="absolute left-[15px]" />
        <input
          ref={input}
          id="search"
          type="search"
          autoComplete="off"
          aria-label={`Search ${personal ? "designs" : "templates"}`}
          placeholder={campaigns ? "Search campaigns, sponsors or sports…" : brands ? "Search brands, offers, or cuisines…" : "Search " + (personal ? "designs" : "templates")}
          value={lib.q}
          onChange={(e) => patchLib({ q: e.target.value, limit: 24 })}
          className="min-h-[44px] w-full max-w-full min-w-0 appearance-auto rounded-[11px] border border-solid border-[#d6dbe3] bg-white py-[11px] pr-[40px] pl-[44px] text-[.94rem] leading-[1.4] text-[#141923] outline-offset-0 [transition:border_.14s] placeholder:text-[#737c8b] focus-visible:[outline:3px_solid_#aabfff] focus-visible:outline-offset-[2px] gs-max-760:text-[1rem] [&::-webkit-search-cancel-button]:hidden"
        />
        <StudioButton
          kind="iconbtn"
          hidden={!lib.q}
          title="Clear search"
          aria-label="Clear search"
          className="absolute right-[11px] size-[28px]"
          onClick={() => {
            patchLib({ q: "" });
            input.current?.focus();
          }}
        >
          <Icon name="close" />
        </StudioButton>
        <kbd hidden={!!lib.q} className="absolute right-[11px] rounded-[5px] border border-solid border-[#e1e4eb] px-[7px] py-0 font-[family-name:StudioInter,sans-serif] text-[13px] text-[#6d7686] gs-max-680:hidden">
          /
        </kbd>
      </div>
    </div>
  );
}
