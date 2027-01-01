"use client";

import { useEffect, useRef } from "react";
import { useBrandEditor } from "@/components/super-admin/graphics-studio/brand-editor/provider";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import SignOutButton from "@/components/super-admin/graphics-studio/sign-out";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";
import { TABS } from "@/utils/graphics-studio/library";
import { routes } from "@/utils/routes";

// ".tabs button", and the chosen tab with its blue underline.
const TAB =
  "relative min-h-[44px] shrink-0 gap-[8px] rounded-none text-[.94rem] font-[550] text-[#596271] gs-max-1150:gap-[6px] gs-991-1279:text-[.9rem] gs-816-990:text-[.84rem] gs-max-815:text-[.875rem]";
const TAB_ACTIVE = "font-semibold text-[#2553ed] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[3px] after:rounded-[4px_4px_0_0] after:box-content after:bg-[#2553ed] after:content-['']";
// The original's phone rules for the "Saved designs" tab alone: an empty marker after it below 816px and,
// below 681px, an inset line instead of the underline when it is chosen (and 12px below 441px).
const TAB_SAVED = "gs-max-815:after:absolute gs-max-815:after:box-content gs-max-815:after:content-[''] gs-max-680:gap-0 gs-max-680:after:text-[.8125rem] gs-max-440:after:text-[12px]";
const TAB_SAVED_ACTIVE = "gs-max-680:after:h-auto gs-max-680:[box-shadow:inset_0_-3px_#2453ed]";

// The library's top bar: the DIME wordmark, the six tabs, Help and the brand kit button.
export default function Navbar({ onHelp }: { onHelp: () => void }) {
  const { lib, openTab, getKit } = useGraphicsStudio();
  const editor = useBrandEditor();
  const tabs = useRef<HTMLDivElement>(null);
  const kit = getKit(lib.tab === "sports" ? "school" : "brand");

  // Where the tabs scroll sideways (phones), bring the chosen one to the middle. The original draws the bar
  // anew for every tab, so it measures from an unscrolled strip; this one stays on the page, so it is put
  // back to the start first.
  useEffect(() => {
    const nav = tabs.current, selected = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav) return;
    nav.scrollLeft = 0;
    if (selected && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = selected.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - selected.offsetWidth) / 2;
    }
  }, [lib.tab]);

  return (
    <header className="border-b border-solid border-[#dee2e9] bg-white">
      <nav className="mx-auto flex h-[var(--nav)] max-w-[1960px] items-center gap-[clamp(18px,1.85vw,36px)] px-[var(--gutter)] gs-816-990:gap-[15px] gs-max-815:grid gs-max-815:grid-cols-[minmax(0,1fr)_auto] gs-max-815:grid-rows-[65px_45px] gs-max-815:gap-0">
        <span className="inline-flex items-center gap-[5px] whitespace-nowrap">
          {/* eslint-disable-next-line @next/next/no-img-element -- the original's plain <img>, 36px wide */}
          <img src={routes.ui.superAdmin.graphicsStudioAsset("images/mark.svg")} alt="" className="w-[36px] max-w-none align-baseline gs-max-390:w-[30px]" />
          <span className="font-[family-name:DSBold,StudioInter,sans-serif] text-[1.65rem] leading-[normal] font-normal tracking-[-.065em] text-[#111827] [-webkit-text-stroke:1.2px] [transform:skewX(-12deg)] gs-max-390:text-[1.42rem]">DIME</span>
          <span className="ml-[10px] border-l border-solid border-[#d1d5de] py-[2px] pr-0 pl-[15px] text-[1rem] font-semibold tracking-[-.04em] gs-816-1490:hidden gs-681-815:inline-flex gs-max-680:hidden">Brand Graphics Studio</span>
        </span>
        <div
          ref={tabs}
          className="flex h-full items-stretch gap-[clamp(13px,1.25vw,24px)] overflow-x-auto whitespace-nowrap [scrollbar-width:none] gs-816-990:gap-[14px] gs-max-815:min-w-0 gs-max-815:justify-start gs-max-815:gap-[22px] gs-max-815:[grid-column:1/-1] gs-max-815:[grid-row:2] gs-max-680:gap-[18px]"
        >
          {TABS.map(([key, title, icon]) => {
            const active = lib.tab === key;
            return (
              <StudioButton
                key={key}
               
                aria-current={active ? "page" : undefined}
                onClick={() => openTab(key)}
                className={cn(TAB, active && TAB_ACTIVE, key === "saved" && TAB_SAVED, key === "saved" && active && TAB_SAVED_ACTIVE)}
              >
                <Icon name={icon} size={18} className="gs-816-1279:hidden gs-max-680:hidden" />
                {title}
              </StudioButton>
            );
          })}
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-[12px] gs-1151-1330:gap-[6px] gs-max-1020:gap-[4px] gs-max-815:[grid-column:2] gs-max-815:[grid-row:1]">
          <StudioButton kind="iconbtn" title="How to use the studio" aria-label="How to use the studio" onClick={onHelp} className="gs-816-1279:hidden gs-max-1020:hidden">
            <Icon name="help" />
          </StudioButton>
          <StudioButton
            kind="btn"
            tone="primary"
            onClick={() => editor.run("kits")}
           
            className="max-w-[210px] gs-max-1020:px-[11px] gs-991-1279:max-w-[170px] gs-816-990:max-w-[118px] gs-max-815:max-w-[166px] gs-max-680:text-[.84rem] gs-max-390:px-[9px]"
          >
            {kit ? (
              <span className="flex items-center pl-[4px] gs-816-990:hidden">
                {[kit.brand.primary, kit.brand.secondary, kit.brand.accent].map((color, i) => (
                  <i key={i} className="-ml-[4px] block size-[19px] rounded-[50%] border border-solid border-[#ffffff95]" style={{ background: color }} />
                ))}
              </span>
            ) : (
              <Icon name="palette" size={19} />
            )}
            <span className="overflow-hidden text-ellipsis">{kit?.brand.school || (lib.tab === "sports" ? "School branding" : "Brand kit")}</span>
            <Icon name="chevron" size={16} />
          </StudioButton>
          {/* Ours, not in the developer's studio: how the super admin signs out. */}
          <SignOutButton />
        </div>
      </nav>
    </header>
  );
}
