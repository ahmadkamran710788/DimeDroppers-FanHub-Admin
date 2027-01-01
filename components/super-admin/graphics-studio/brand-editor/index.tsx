"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import type { BrandPane } from "@/components/super-admin/graphics-studio/brand-editor/controller";
import Panel, { PageControls } from "@/components/super-admin/graphics-studio/brand-editor/panel";
import { useBrandEditor } from "@/components/super-admin/graphics-studio/brand-editor/provider";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import { useHelp } from "@/components/super-admin/graphics-studio/help";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { useCampaignLibrary } from "@/components/super-admin/graphics-studio/library/use-campaign-library";
import Pick from "@/components/super-admin/graphics-studio/pick";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";
import { phoneStates } from "@/utils/graphics-studio/brand-project";
import { Catalog } from "@/utils/graphics-studio/catalog";
import type { IconName } from "@/utils/graphics-studio/icons";
import { fmtMenus, isBrand, isPO, packList, sizes } from "@/utils/graphics-studio/library";
import { Partner } from "@/utils/graphics-studio/partner";

// The tools down the left side, in the original's order.
const TOOLS: [BrandPane, IconName][] = [["Branding", "shield"], ["Media", "image"], ["Colors", "palette"], ["Text", "type"], ["Offer", "tag"], ["Events", "calendar"], ["Sponsor", "trophy"]];
const LINE = "border-solid border-[#dee2e9]";
// ".sep": the thin line between groups in the top bar.
const SEP = "mx-[6px] my-0 h-[24px] w-px bg-[#dee2e9] gs-max-960:mx-[3px] gs-max-760:hidden";
// ".edbar .btn" and ".edbar .iconbtn" on phones.
const BAR_BUTTON = "gs-max-760:min-h-[35px] gs-max-760:px-[10px]";
const BAR_ICON = "gs-max-760:h-[32px] gs-max-760:w-[30px]";
// "#worktop .pick": the dropdowns above the canvas (white under the pointer too).
const TOP_PICK = "rounded-[9px] border-[#d8dee9] bg-white [box-shadow:0_1px_5px_#1823390b] [&:hover]:border-[#d8dee9] [&:hover]:bg-white gs-max-760:min-h-[31px]";
// …of a Brands or Sports design, and of a Partner Offer (".offerEditor #worktop :is(.pick,.btn)").
const TOP_PICK_DESIGN = "gs-max-960:text-[.83rem] gs-short-760:gap-[3px] gs-short-760:px-[5px] gs-short-760:text-[.74rem]";
const TOP_OFFER = "gs-max-970:px-[9px] gs-max-970:text-[13px] gs-max-760:min-h-[30px] gs-max-440:min-h-[32px] gs-max-440:gap-[3px] gs-max-440:px-[6px] gs-max-440:text-[12px]";
// "#workfoot .zoom, .dims": the white boxes under the canvas.
const FOOT_BOX = "flex h-[38px] items-center gap-[5px] rounded-[9px] border border-solid border-[#d8dee9] bg-white py-0 text-[.835rem] leading-none text-[#475065] [box-shadow:0_1px_5px_#1823390b] gs-max-760:h-[30px] gs-max-760:gap-[2px] gs-max-760:text-[.78rem]";
const FOOT_ICON = "h-[30px] w-[29px] max-w-[45px] min-w-[28px] gs-max-760:size-[24px] gs-max-760:[&>svg]:h-[14px]";

// The Brands, Sports and Partner Offers editor: the top bar (back, name, undo, Save, Download), the tools,
// the form, and the canvas with its pack, size, page and zoom controls. Markup and sizes are the original's.
export default function BrandEditor() {
  const ed = useBrandEditor();
  const { profiles } = useGraphicsStudio();
  const snap = useSyncExternalStore(ed.subscribe, ed.getSnapshot, ed.getSnapshot);
  const help = useHelp(useCampaignLibrary().openProject);

  // The page stops scrolling and is named after the design; the editor then sizes and paints its canvas.
  useLayoutEffect(() => {
    document.body.classList.add("gs-editing");
    document.title = (ed.D?.title || "") + " | Dime Brand Graphics Studio";
    ed.mounted();
    return () => {
      ed.unmounted();
      document.body.classList.remove("gs-editing");
      document.title = "Dime Brand Graphics Studio";
    };
  }, [ed]);

  // A new form starts from its top, unless the editor asked to stay where it was.
  useLayoutEffect(() => {
    ed.afterPanel(snap.stay);
  }, [ed, snap.panel, snap.stay]);

  const D = ed.D;
  if (!D) return null;
  const po = isPO(D), ad = isBrand(D), pages = ed.pages();
  const tools = TOOLS.filter(([k]) => (k === "Offer" ? ad : k !== "Events" || Catalog.schedule(D.k)));

  return (
    <div className="flex h-[100dvh] flex-col">
      <header className={cn("z-[2] flex h-[69px] flex-none items-center gap-[12px] border-b bg-white px-[26px] py-0 gs-max-960:gap-[8px] gs-max-960:px-[12px] gs-max-760:h-[57px] gs-max-760:gap-[6px] gs-max-760:px-[9px]", LINE)}>
        <StudioButton aria-label="Library" onClick={() => ed.run("back")} className="gap-[4px] py-[8px] pr-[6px] pl-0 text-[.94rem] gs-max-760:py-[6px] gs-max-760:pr-0">
          <Icon name="back" size={21} />
          <span className="gs-max-760:hidden">Library</span>
        </StudioButton>
        <span className={SEP} />
        <div className="relative mr-auto flex max-w-[360px] min-w-0 flex-1 items-center gap-[8px] gs-max-960:max-w-[275px] gs-max-760:max-w-none">
          <input
            aria-label="Design name"
            id="designTitle"
            maxLength={85}
            data-path="title"
            defaultValue={D.title}
            className="w-full max-w-full min-w-0 overflow-hidden rounded-[8px] border border-solid border-transparent bg-transparent py-[7px] pr-[32px] pl-[9px] text-[.967rem] leading-[1.4] font-semibold tracking-[-.02em] text-ellipsis [transition:border_.14s] placeholder:text-[#737c8b] focus-visible:[outline:3px_solid_#aabfff] focus-visible:outline-offset-[2px] gs-max-760:px-px gs-max-760:py-[6px] gs-max-760:text-[.9rem] [&:hover]:border-[#dee2e9]"
          />
          <span aria-hidden="true" className="pointer-events-none absolute right-[10px] flex text-[#626b7a] gs-max-760:hidden">
            <Icon name="edit" size={15} />
          </span>
        </div>
        <div className="flex items-center gap-[2px]">
          <StudioButton kind="iconbtn" title="Undo" aria-label="Undo" disabled={!ed.canUndo} onClick={() => ed.run("undo")} className={BAR_ICON}>
            <Icon name="undo" />
          </StudioButton>
          <StudioButton kind="iconbtn" title="Redo" aria-label="Redo" disabled={!ed.canRedo} onClick={() => ed.run("redo")} className={BAR_ICON}>
            <Icon name="redo" />
          </StudioButton>
        </div>
        <span className={SEP} />
        <StudioButton kind="btn" aria-label="Save" onClick={() => ed.run("save")} className={BAR_BUTTON}>
          <Icon name="save" size={17} />
          <span className="gs-max-760:hidden">{ed.editingId && !ed.dirty ? "Saved" : "Save"}</span>
        </StudioButton>
        <StudioButton kind="btn" tone="primary" aria-label="Download" onClick={() => ed.run("download")} className={BAR_BUTTON}>
          <Icon name="download" size={18} />
          <span className="gs-max-760:hidden">Download</span>
        </StudioButton>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[84px_clamp(314px,25vw,390px)_minmax(0,1fr)] gs-max-960:grid-cols-[77px_297px_minmax(0,1fr)] gs-max-760:grid-cols-[1fr] gs-max-760:grid-rows-[minmax(240px,1.27fr)_63px_minmax(170px,1fr)] gs-short-760:grid-cols-[1.25fr_1fr] gs-short-760:grid-rows-[52px_1fr]">
        <nav
          aria-label="Editing tools"
          className={cn(
            "flex min-h-0 flex-col items-center gap-[6px] overflow-auto border-r bg-white px-[7px] py-[16px] [scrollbar-width:thin] gs-max-760:flex-row gs-max-760:justify-evenly gs-max-760:gap-px gs-max-760:border-b gs-max-760:px-[6px] gs-max-760:py-[3px] gs-max-760:[grid-row:2] gs-max-390:justify-start gs-short-760:justify-start gs-short-760:[grid-column:2] gs-short-760:[grid-row:1]",
            LINE,
          )}
        >
          {tools.map(([name, icon]) => {
            const on = ed.currentPane === name;
            return (
              <StudioButton
                key={name}
                aria-pressed={on}
                onClick={() => ed.run("pane:" + name)}
                className={cn(
                  "h-[68px] w-full shrink-0 flex-col gap-[6px] text-[.79rem] font-[550] tracking-[-.01em] text-[#485163] gs-max-760:h-[54px] gs-max-760:w-auto gs-max-760:grow gs-max-760:gap-[4px] gs-max-760:px-[6px] gs-max-760:text-[.74rem] gs-max-680:px-[4px] gs-max-680:text-[.71rem] gs-max-390:px-[3px] gs-max-390:text-[.67rem] gs-short-760:h-[44px] gs-short-681-760:text-[.716rem] gs-max-760:[&>svg]:size-[20px] [&:hover]:bg-[#ecf1ff] [&:hover:not(:disabled)]:text-[#224eda]",
                  on && "bg-[#ecf1ff] font-semibold text-[#224eda]",
                )}
              >
                <Icon name={icon} size={23} />
                {ad && name === "Sponsor" ? "Partner" : name}
              </StudioButton>
            );
          })}
          <span className="flex-1 gs-max-760:hidden" />
          <StudioButton kind="iconbtn" title="How to use the editor" aria-label="How to use the editor" onClick={help} className="gs-max-760:hidden [&:hover:not(:disabled)]:text-[#224eda]">
            <Icon name="help" />
          </StudioButton>
        </nav>

        <aside
          id="panel"
          className={cn(
            "min-h-0 overflow-auto border-r bg-white px-[clamp(18px,1.65vw,26px)] pt-[26px] pb-[28px] [scrollbar-width:thin] gs-max-960:px-[14px] gs-max-960:py-[20px] gs-max-760:px-[20px] gs-max-760:pt-[16px] gs-max-760:pb-[35px] gs-max-760:[grid-row:3] gs-short-760:[grid-column:2] gs-short-760:[grid-row:2]",
            LINE,
          )}
        >
          <Panel key={snap.panel} ed={ed} serial={snap.panel} profiles={profiles} />
        </aside>

        <main className="flex min-h-0 min-w-0 flex-col items-stretch bg-[#e9ecf2] [background-image:radial-gradient(#cfd5df_0.75px,transparent_0.75px)] [background-size:17px_17px] gs-max-760:[grid-row:1] gs-short-760:[grid-column:1] gs-short-760:[grid-row:1/-1]">
          <div id="worktop" className={cn("flex flex-none items-center justify-center gap-[12px] px-[12px] py-[14px] gs-max-960:gap-[7px] gs-max-960:px-[6px] gs-max-960:py-[11px] gs-max-760:gap-[5px] gs-max-760:p-[4px]", po && "gap-[9px] gs-max-970:gap-[5px] gs-max-960:gap-[5px]")}>
            {po ? (
              <>
                <Pick id="layout" values={Object.fromEntries(Partner.looks.map((v, i) => [i, v]))} value={D.p} ariaLabel="Banner layout" icon="layers" className={cn(TOP_PICK, TOP_OFFER, "gs-max-440:max-w-[31%] gs-short-760:gap-[3px]")} iconClassName="gs-max-960:hidden" onChange={() => {}} uncontrolled />
                <Pick id="phoneState" values={phoneStates} value={ed.phoneState} ariaLabel="Preview state" className={cn(TOP_PICK, TOP_OFFER, "gs-max-440:max-w-[31%] gs-short-760:gap-[3px]")} onChange={() => {}} uncontrolled />
                <StudioButton kind="btn" tone="primary" onClick={() => ed.run("mobileDemo")} className={cn("min-h-[38px] gs-max-970:[&>svg]:hidden", TOP_OFFER, "gs-max-760:px-[8px] gs-max-440:px-[6px]")}>
                  <Icon name="phone" size={17} />
                  <span className="gs-max-370:text-[0px] gs-max-370:after:text-[12px] gs-max-370:after:content-['Preview']">Mobile preview</span>
                </StudioButton>
              </>
            ) : (
              <>
                <Pick id="layout" values={Object.fromEntries(packList(D).map((p, i) => [i, p + " pack"]))} value={D.p} ariaLabel="Design pack" icon="layers" className={cn(TOP_PICK, TOP_PICK_DESIGN)} iconClassName="gs-max-960:hidden" onChange={() => {}} uncontrolled />
                <Pick id="size" values={fmtMenus} value={D.format} ariaLabel="Canvas format" icon={D.format as IconName} className={cn(TOP_PICK, TOP_PICK_DESIGN)} iconClassName="gs-max-960:hidden" onChange={() => {}} uncontrolled />
              </>
            )}
          </div>
          <div id="viewport" className={cn("flex min-h-0 min-w-0 flex-1 overflow-auto px-[12px] py-[8px] [scrollbar-width:thin] gs-max-760:px-[6px] gs-max-760:py-px", po && "pt-[10px] pb-[12px] gs-max-760:pt-[9px] gs-max-760:pb-[11px]")}>
            {/* The editor sizes this to the window and paints the design on the canvas. */}
            <div
              id="sheet"
              className={cn(
                "m-auto flex-none bg-white [box-shadow:0_4px_20px_#141a2820]",
                po && "relative overflow-hidden rounded-[10.4%/4.8%] bg-[#05080d] [box-shadow:0_0_0_4px_#21242b,0_0_0_6px_#9c9ca1,0_17px_36px_#1522443b] gs-max-760:[box-shadow:0_0_0_3px_#2a2c31,0_0_0_4px_#8a8e97,0_7px_16px_#29375930]",
              )}
            >
              <canvas id="art" aria-label="Design preview" className="block size-full max-w-none touch-none align-baseline" />
            </div>
          </div>
          <div id="workfoot" className={cn("flex flex-none items-center justify-center gap-[16px] px-[12px] py-[14px] gs-max-960:gap-[7px] gs-max-960:px-[6px] gs-max-960:py-[11px] gs-max-760:gap-[5px] gs-max-760:p-[4px]", po && "gs-max-760:hidden")}>
            {po ? <span className={cn(FOOT_BOX, "px-[13px]")}>Mobile · Preview only</span> : pages > 1 ? <PageControls ed={ed} foot /> : <span className={cn(FOOT_BOX, "px-[13px]")}>{`${sizes[D.format].slice(1, 3).join(" × ")} px`}</span>}
            <div className={cn(FOOT_BOX, "px-[6px] gs-max-760:px-[4px]")}>
              <StudioButton kind="iconbtn" title="Zoom out" aria-label="Zoom out" onClick={() => ed.run("minus")} className={FOOT_ICON}>
                <Icon name="minus" />
              </StudioButton>
              <StudioButton id="percent" title="Fit to window" onClick={() => ed.run("fit")} className="h-[30px] w-[46px] max-w-[45px] min-w-[28px] text-[.83rem] gs-max-760:h-[24px]">
                {ed.percent}
              </StudioButton>
              <StudioButton kind="iconbtn" title="Zoom in" aria-label="Zoom in" onClick={() => ed.run("plus")} className={FOOT_ICON}>
                <Icon name="plus" />
              </StudioButton>
              <StudioButton kind="iconbtn" title="Fit to window" aria-label="Fit to window" onClick={() => ed.run("fit")} className={FOOT_ICON}>
                <Icon name="fit" />
              </StudioButton>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
