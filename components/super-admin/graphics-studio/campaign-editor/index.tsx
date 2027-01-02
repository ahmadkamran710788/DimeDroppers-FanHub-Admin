"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import { CampaignEditorController, type Pane } from "@/components/super-admin/graphics-studio/campaign-editor/controller";
import { IconButton } from "@/components/super-admin/graphics-studio/campaign-editor/fields";
import Panel from "@/components/super-admin/graphics-studio/campaign-editor/panel";
import Phone from "@/components/super-admin/graphics-studio/campaign-editor/phone";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { useGraphicsStudio, type OpenCampaign } from "@/context/graphics-studio";
import { cn } from "@/utils/cn";
import { label, looks } from "@/utils/graphics-studio/campaigns";
import type { IconName } from "@/utils/graphics-studio/icons";
import { routes } from "@/utils/routes";

const PANES: [Pane, IconName][] = [["Text", "type"], ["Colors", "palette"], ["Media", "image"], ["Setup", "sliders"]];
const LINE = "border-solid border-[#e0e3ea]";
// ".edbar .btn" as the bar gets narrower.
const TOOL = "gs-max-1010:px-[12px] gs-max-790:min-h-[38px] gs-max-790:gap-[5px] gs-max-790:px-[10px] gs-max-790:text-[13px] gs-max-385:px-[8px] gs-max-385:text-[12px] gs-max-340:px-[6px]";
// ".edbar .history .iconbtn".
const HISTORY = "gs-max-790:w-[29px] gs-max-385:w-[25px] gs-max-340:w-[22px]";
const H3 = "text-[1rem] font-bold tracking-[-.02em]";

// The campaign editor (the screen the developer's link opens on a campaign): the form on the left, the 16:9
// banner with its five design styles in the middle, and the phone preview on the right.
export default function CampaignEditor({ open }: { open: OpenCampaign }) {
  const studio = useGraphicsStudio();
  const [ed] = useState(() => new CampaignEditorController(open, studio));
  const snap = useSyncExternalStore(ed.subscribe, ed.getSnapshot, ed.getSnapshot);

  // The editor's actions always reach the studio's latest state.
  useEffect(() => {
    ed.setHost(studio);
  }, [ed, studio]);

  // The original swaps its stylesheet and the page's title while the editor is open.
  useLayoutEffect(() => {
    document.documentElement.dataset.gsMode = "campaign";
    document.title = ed.D.name + " · Dime Brand Graphics Studio";
    ed.mount(open.start);
    return () => {
      ed.unmount();
      delete document.documentElement.dataset.gsMode;
      document.title = "Dime Brand Graphics Studio";
    };
  }, [ed, open.start]);

  const D = ed.D, media = ed.media;
  const clip = media && "videoWidth" in media && media.videoWidth ? media : null;

  return (
    <>
      <header className={cn("flex h-[70px] items-center gap-[15px] border-b bg-white px-[24px] py-0 gs-max-1150:gap-[10px] gs-max-1150:px-[16px] gs-max-790:sticky gs-max-790:top-0 gs-max-790:z-[5] gs-max-790:h-[58px] gs-max-790:gap-[5px] gs-max-790:px-[10px]", LINE)}>
        <StudioButton title="Back to gallery" aria-label="Back to gallery" onClick={() => ed.run("home")} className="flex-none gap-[5px] gs-max-790:gap-0 gs-max-790:px-[6px] gs-max-790:text-[0px] gs-max-340:px-0">
          <Icon name="back" size={21} />
          {/* eslint-disable-next-line @next/next/no-img-element -- the original's plain <img> */}
          <img src={routes.ui.superAdmin.graphicsStudioAsset("images/mark.svg")} alt="" className="ml-[6px] w-[33px] max-w-none align-baseline gs-max-790:hidden" />
        </StudioButton>
        <div className="mx-[6px] my-0 h-[24px] w-px bg-[#e0e3ea] gs-max-1010:hidden" />
        <span className="min-w-0 overflow-hidden text-[16px] font-bold tracking-[-.03em] text-ellipsis whitespace-nowrap gs-max-790:hidden">{D.name || "Untitled campaign"}</span>
        <div className="flex items-center gap-px gs-max-790:gap-0">
          <StudioButton kind="iconbtn" title="Undo" aria-label="Undo" disabled={!ed.canUndo} onClick={() => ed.run("undo")} className={HISTORY}>
            <Icon name="undo" />
          </StudioButton>
          <StudioButton kind="iconbtn" title="Redo" aria-label="Redo" disabled={!ed.canRedo} onClick={() => ed.run("redo")} className={HISTORY}>
            <Icon name="redo" />
          </StudioButton>
          <StudioButton kind="iconbtn" title="Reset template" aria-label="Reset template" onClick={() => ed.run("reset")} className={HISTORY}>
            <Icon name="reset" />
          </StudioButton>
        </div>
        <div className="flex-1 gs-max-790:hidden" />
        <span aria-live="polite" className="min-w-max text-[13px] text-[#657083] gs-max-1150:hidden">
          {ed.statusText}
        </span>
        <div className="flex items-center gap-[9px] gs-max-1010:gap-[7px] gs-max-790:ml-auto gs-max-790:gap-[5px] gs-max-385:gap-[4px]">
          {/* ".edbar .brandbtn": the blue brand kit button drawn white here; its hover stays the blue button's. */}
          <StudioButton kind="btn" tone="primary" onClick={() => ed.run("kits")} className="min-h-[42px] max-w-[200px] min-w-0 gap-[9px] overflow-hidden border-[#e0e3ea] bg-white px-[16px] font-medium whitespace-nowrap text-[#121722] gs-max-1010:hidden">
            <Icon name="palette" size={18} />
            <span className="block min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{ed.kit?.name || "Brand kit"}</span>
            <Icon name="chevron" size={15} />
          </StudioButton>
          <IconButton icon="portrait" onClick={() => ed.run("preview")} className={cn(TOOL, "hidden gs-max-1010:flex gs-max-790:[&>svg]:hidden")}>
            Preview
          </IconButton>
          <IconButton icon="save" onClick={() => ed.run("save")} className={cn(TOOL, "gs-max-790:[&>svg]:hidden")}>
            Save
          </IconButton>
          {ed.publishText && (
            <IconButton icon="check" onClick={() => ed.run("publish")} className={cn(TOOL, "gs-max-790:[&>svg]:hidden")}>
              {ed.publishText}
            </IconButton>
          )}
          <IconButton icon="download" tone="primary" onClick={() => ed.run("export")} className={cn(TOOL, "gs-max-790:[&>svg]:hidden")}>
            Export
          </IconButton>
        </div>
      </header>
      <main className="grid h-[calc(100dvh-70px)] grid-cols-[clamp(310px,25vw,380px)_minmax(0,1fr)_clamp(338px,28vw,450px)] gs-max-1150:grid-cols-[300px_minmax(0,1fr)_320px] gs-max-1010:grid-cols-[340px_minmax(0,1fr)] gs-max-790:flex gs-max-790:h-auto gs-max-790:flex-col">
        <aside className={cn("flex min-h-0 flex-col border-r bg-white gs-max-790:order-2 gs-max-790:overflow-visible gs-max-790:border-0", LINE)}>
          <div className={cn("flex min-h-[71px] justify-between border-b px-[13px] py-0 gs-max-790:sticky gs-max-790:top-[58px] gs-max-790:z-[3] gs-max-790:min-h-[60px] gs-max-790:bg-white gs-max-790:[box-shadow:0_-1px_#e6e9ed]", LINE)}>
            {PANES.map(([name, icon]) => (
              <StudioButton
                key={name}
                onClick={() => ed.run("pane:" + name)}
                className={cn(
                  "relative flex-1 flex-col gap-[5px] rounded-none text-[13px] text-[#566276]",
                  ed.tab === name && "font-bold text-[#2559ee] after:absolute after:right-[5px] after:bottom-[-1px] after:left-[5px] after:box-content after:h-[3px] after:rounded-[4px_4px_0_0] after:bg-current after:content-['']",
                )}
              >
                <Icon name={icon} size={21} />
                {name}
              </StudioButton>
            ))}
          </div>
          <Panel ed={ed} version={snap.panel} keep={snap.keep} />
        </aside>
        <section className="flex min-w-0 overflow-auto bg-[#f2f4f8] px-[clamp(18px,2.6vw,55px)] py-[25px] [background-image:radial-gradient(#d0d6e0_.75px,transparent_.9px)] [background-position:center] [background-size:17px_17px] gs-max-1150:px-[20px] gs-max-790:block gs-max-790:overflow-visible gs-max-790:px-[20px] gs-max-790:py-[16px]">
          <div className="m-auto grid w-full max-w-[890px] grid-cols-[100%] gap-[15px] gs-max-790:max-w-[min(510px,60.44vh)] gs-max-790:gap-[10px]">
            <div className="flex items-center justify-between gap-[10px] gs-max-790:hidden">
              <h3 className={H3}>{label(D)}</h3>
              <span className="text-[13px] leading-[1.5] text-[#626b7a]">Fan Hub banner · 16:9</span>
            </div>
            <canvas
              id="banner"
              width={1440}
              height={810}
              aria-label="Campaign banner"
              className="block h-auto w-full cursor-grab touch-none rounded-[12px] bg-[#e1e5ef] align-baseline [aspect-ratio:16/9] [box-shadow:0_8px_26px_#1929461c] active:cursor-grabbing gs-max-790:m-auto gs-max-790:max-h-[34vh] gs-max-790:max-w-[60.44vh]"
            />
            {/* ".canvasbar": the hint under the banner, or a video's play button and scrubber. */}
            <div className="flex min-h-[24px] items-center justify-center gap-[7px] text-[13px] text-[#566477] gs-max-790:hidden">
              {clip ? (
                <>
                  <IconButton icon={clip.paused ? "play" : "pause"} small onClick={() => ed.run("play")}>
                    {clip.paused ? "Play" : "Pause"}
                  </IconButton>
                  <input aria-label="Video frame" id="scrub" type="range" step=".01" min="0" max={clip.duration} defaultValue={clip.currentTime} className="cursor-pointer accent-[#2559ee]" />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Icon name="move" size={16} />
                  Drag to reposition • Scroll to zoom
                </>
              )}
            </div>
            <div className="mt-[13px] grid gap-[14px] gs-max-790:mt-[3px]">
              <h3 className={cn(H3, "gs-max-790:hidden")}>Design style</h3>
              <div className="grid grid-cols-[repeat(5,1fr)] gap-[12px] gs-max-1150:gap-[7px]">
                {Object.entries(looks).map(([key, title]) => (
                  <StudioButton key={key} data-look={key} onClick={() => ed.run("look:" + key)} className={cn("flex w-full min-w-0 flex-col gap-[8px] text-[13px] font-medium text-[#566377] gs-max-1150:text-[12px] gs-max-790:gap-[5px]", D.look === key && "font-semibold text-[#2559ee]")}>
                    <span className="relative block w-full [aspect-ratio:16/9]">
                      <canvas width={240} height={135} className={cn("absolute inset-0 block size-full rounded-[6px] object-cover align-baseline", D.look === key && "[outline:2px_solid_#2559ee] outline-offset-[2px]")} />
                    </span>
                    {title}
                  </StudioButton>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className={cn("flex min-h-0 min-w-0 flex-col items-center border-l bg-white px-[22px] pt-[18px] pb-[16px] gs-max-1150:px-[13px] gs-max-1010:hidden", LINE)}>
          <div className="mx-0 mt-0 mb-[12px] flex w-full max-w-[400px] items-center gap-[4px]">
            <h3 className={cn(H3, "min-w-0 flex-1")}>Mobile preview</h3>
            <StudioButton kind="iconbtn" title="Restart preview" aria-label="Restart preview" onClick={() => ed.run("replay")} className="size-[32px]">
              <Icon name="reset" />
            </StudioButton>
            <StudioButton kind="iconbtn" title="Expand mobile preview" aria-label="Expand mobile preview" onClick={() => ed.run("preview")} className="size-[32px]">
              <Icon name="fit" />
            </StudioButton>
          </div>
          <div className="flex max-h-full min-h-0 w-full flex-1 items-center justify-center">
            <Phone id="phone" />
          </div>
        </section>
      </main>
    </>
  );
}
