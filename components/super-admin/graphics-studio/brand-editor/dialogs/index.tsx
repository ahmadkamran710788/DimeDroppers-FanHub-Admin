"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { BrandEditorController, KitDraft } from "@/components/super-admin/graphics-studio/brand-editor/controller";
import { BrandControls, ColorFields, H3, HINT_PLAIN, INPUT, PaletteGrid, RULE, SponsorControls } from "@/components/super-admin/graphics-studio/brand-editor/fields";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import Pick from "@/components/super-admin/graphics-studio/pick";
import { SHEET_BUTTON } from "@/components/super-admin/graphics-studio/sheet";
import { phoneStates, recordType } from "@/utils/graphics-studio/brand-project";
import type { IconName } from "@/utils/graphics-studio/icons";
import { isBrand, isPO, sizes } from "@/utils/graphics-studio/library";
import { Partner } from "@/utils/graphics-studio/partner";
import type { KitRecord } from "@/utils/graphics-studio/store";
import type { Design } from "@/utils/graphics-studio/types";

// What the Brands, Sports and Partner Offers editor and the Brand kit show inside the studio's dialog: the
// bodies and footers the original writes as HTML in dialog(…) calls. Each button runs one of the editor's
// actions by the original's name.

interface Runner {
  ed: BrandEditorController;
}

// A plain paragraph (the confirmations).
export function TextBody({ text }: { text: string }) {
  return <p>{text}</p>;
}

interface ConfirmFooterProps extends Runner {
  // The grey text button on the left: [action, label].
  plain?: [string, string];
  cancel?: boolean;
  cancelAction?: string;
  // The main button: [action, label, icon].
  primary: [string, string, IconName?] | null;
  // The main button in red.
  danger?: boolean;
}

// A dialog's buttons: an optional grey one on the left, Cancel, and the main one.
export function ConfirmFooter({ ed, plain, cancel, cancelAction = "dismiss", primary, danger }: ConfirmFooterProps) {
  return (
    <>
      {plain && (
        <>
          <StudioButton kind="plain" onClick={() => ed.run(plain[0])} className="gs-max-760:text-[.825rem]">
            {plain[1]}
          </StudioButton>
          <span className="flex-1" />
        </>
      )}
      {cancel && (
        <StudioButton kind="btn" onClick={() => ed.run(cancelAction)} className={SHEET_BUTTON}>
          Cancel
        </StudioButton>
      )}
      {primary && (
        <StudioButton kind="btn" tone={danger ? "danger" : "primary"} onClick={() => ed.run(primary[0])} className={SHEET_BUTTON}>
          {primary[2] && <Icon name={primary[2]} size={18} />}
          {primary[1]}
        </StudioButton>
      )}
    </>
  );
}

// ".option": one row of the download list.
function Option({ ed, action, icon, title, note }: Runner & { action: string; icon: IconName; title: string; note: string }) {
  return (
    <StudioButton onClick={() => ed.run(action)} className="gap-[15px] border border-solid border-[#dee2e9] px-[15px] py-[13px] text-left whitespace-normal ![justify-content:flex-start] [&:hover]:border-[#b9c9fc] [&:hover]:bg-[#ecf1ff]">
      <Icon name={icon} size={23} className="text-[#2553ed]" />
      <span>
        <strong className="block text-[.94rem] tracking-[-.01em]">{title}</strong>
        <small className="mt-[2px] block text-[.83rem] font-normal text-[#626b7a]">{note}</small>
      </span>
    </StudioButton>
  );
}

// "Download design": PNG, JPG, every page as a ZIP, a video where the browser can record one, and the
// editable project; a Partner Offer also has its mobile kit, banner and data.
export function DownloadBody({ ed }: Runner) {
  const D = ed.D as Design;
  const [, w, h] = sizes[D.format], video = D.media.type === "video" && D.media.mode === "photo" && !!D.media.src, type = recordType();
  const pages = ed.pages();
  const summary = `${w} × ${h} pixels${pages > 1 ? " · Page " + (D.page + 1) : ""}${video ? " · Current frame" : ""}`;
  return (
    <>
      <div className="mb-[16px] grid gap-[9px]">
        {isPO(D) && (
          <>
            <Option ed={ed} action="mobileZip" icon="folder" title="Mobile implementation kit" note={"Offer JSON, banner, mobile preview and editable project" + (Partner.video(D) ? ", plus source video and overlay" : "")} />
            <Option ed={ed} action="heroOnly" icon="image" title="Banner only" note="1200 × 694 PNG · No phone frame or interface" />
            <Option ed={ed} action="jsonOnly" icon="layers" title="Offer data" note="JSON for your mobile app · Requires matching banner" />
          </>
        )}
        <Option ed={ed} action="export:png" icon="image" title="PNG image" note={summary} />
        <Option ed={ed} action="export:jpeg" icon="image" title="JPG image" note={"Smaller file · " + summary} />
        {pages > 1 && <Option ed={ed} action="export:zip" icon="folder" title="All pages as PNG" note={pages + " graphics in one ZIP file"} />}
        {video && type ? (
          <Option ed={ed} action="record" icon="video" title={"Video · " + (type.includes("mp4") ? "MP4" : "WebM")} note="Up to 15 seconds from the start · Silent · Current page" />
        ) : (
          video && <p className={HINT_PLAIN}>Video recording is unavailable here. Use a browser with canvas recording or download a still.</p>
        )}
        <Option ed={ed} action="project" icon="layers" title="Editable project" note="Dime JSON with all pages, colors and media" />
      </div>
      <p className={HINT_PLAIN}>Export only media and logos you have permission to use.</p>
    </>
  );
}

// A saved design's menu.
export function ManageBody({ ed, id }: Runner & { id: string }) {
  const row = (action: string, label: string, icon: IconName) => (
    <StudioButton kind="btn" onClick={() => ed.run(action + ":" + id)}>
      <Icon name={icon} size={18} />
      {label}
    </StudioButton>
  );
  return (
    <div className="grid gap-[10px]">
      {row("openSaved", "Edit design", "edit")}
      {row("dupe", "Duplicate design", "copy")}
      {row("confirmDelete", "Delete design", "trash")}
    </div>
  );
}

// "Import schedule": three columns pasted from a spreadsheet, or a CSV file.
export function CsvBody({ ed }: Runner) {
  const D = ed.D as Design;
  return (
    <>
      <p className={HINT_PLAIN}>Paste three columns from a spreadsheet or choose a CSV file. Use one event per line in this order.</p>
      <p className="mx-0 mt-[16px] mb-[9px] text-[.881rem] font-semibold">{ed.rowTitles().join(" \u00a0·\u00a0 ")}</p>
      <textarea id="pasted" rows={7} aria-label="Schedule rows" placeholder={D.k === 2 ? "4:00 PM,vs Central,JV" : "Sep 24,at Central,7:00 PM"} className={INPUT + " mx-0 mt-0 mb-[12px] resize-y"} />
      <div className="flex items-center justify-between gap-[10px]">
        <StudioButton kind="btn" small onClick={() => ed.run("csvFile")}>
          <Icon name="upload" size={18} />
          Choose CSV
        </StudioButton>
        <StudioButton kind="link" onClick={() => ed.run("csvTemplate")}>
          Sample CSV
        </StudioButton>
      </div>
      <label className="mx-0 mt-[17px] mb-[12px] flex cursor-pointer items-center gap-[10px] text-[.91rem]">
        <input type="checkbox" id="append" className="cursor-pointer accent-[#2553ed] [margin:3px_3px_3px_4px]" /> Append to the current schedule
      </label>
      <p className={HINT_PLAIN}>Leave this off to replace existing rows. Undo restores them.</p>
    </>
  );
}

const LOADER = "size-[24px] animate-[twirl_.65s_linear_infinite] rounded-[50%] border-[3px] border-solid border-[#dde6ff] border-t-[#2553ed]";

// "Preparing graphics": the export writes "Rendering page 2 of 5" into #progress.
export function ProgressBody() {
  return (
    <div className="flex items-center gap-[10px]">
      <div className={LOADER} />
      <p id="progress" />
    </div>
  );
}

// "Exporting video": the seconds left are written into #progress.
export function RecordingBody() {
  return (
    <>
      <div className="flex items-center gap-[10px]">
        <div className={LOADER} />
        <p id="progress">Starting clip…</p>
      </div>
      <p className={HINT_PLAIN}>Keep this tab active while the video records.</p>
    </>
  );
}

interface KitBodyProps extends Runner {
  kit: KitDraft;
  profiles: KitRecord[];
}

// "Brand kit" / "School branding": what the kit is for, the saved kits, two previews, and the kit's logo,
// names, colours and partner.
export function KitBody({ ed, kit, profiles }: KitBodyProps) {
  const ad = isBrand(kit), noun = ad ? "Brand" : "School";
  const others = Object.fromEntries(profiles.filter((r) => isBrand(r) === ad).map((x) => [x.id, x.brand.school]));

  // The previews are drawn once the two canvases are on the page.
  useEffect(() => {
    ed.drawKit();
  }, [ed]);

  return (
    <>
      <div className="sticky top-0 [align-self:start] gs-max-760:static">
        <p className={HINT_PLAIN}>{(ad ? "Apply your identity to 384 brand templates, 96 mobile offers and 14 Fan Hub campaigns. Your business also appears on sports graphics without another sponsor." : "Apply your school identity across all 64 sports templates.") + " Saved designs keep their original branding."}</p>
        {Object.keys(others).length > 0 && (
          <div className="mt-[16px] flex items-center gap-[6px]">
            <Pick id="kitselect" values={{ new: "New " + noun.toLowerCase(), ...others }} value={kit.id || "new"} ariaLabel={noun + " kits"} icon="shield" className="min-h-[42px] min-w-0 flex-1 overflow-hidden text-[#141923] ![justify-content:space-between] [&>span]:flex-1" onChange={() => {}} uncontrolled />
            {kit.id && (
              <StudioButton kind="iconbtn" title="Delete this kit" aria-label="Delete this kit" onClick={() => ed.run("deleteKit")}>
                <Icon name="trash" />
              </StudioButton>
            )}
            <StudioButton kind="btn" small onClick={() => ed.run("newKit")}>
              <Icon name="plus" size={18} />
              New
            </StudioButton>
          </div>
        )}
        <div className="mt-[20px] grid grid-cols-[1fr_1fr] gap-[11px] rounded-[12px] bg-[#f7f8fb] p-[13px] gs-max-760:mx-auto gs-max-760:mt-[12px] gs-max-760:mb-[18px] gs-max-760:max-w-[250px] gs-max-760:p-[9px]">
          <canvas id="kitpreview1" width={432} height={540} className="inline w-full rounded-[6px] align-baseline [box-shadow:0_1px_5px_#1723361a]" />
          <canvas id="kitpreview2" width={432} height={540} className="inline w-full rounded-[6px] align-baseline [box-shadow:0_1px_5px_#1723361a]" />
        </div>
      </div>
      <div>
        <BrandControls from={kit} onAction={ed.run} firstInColumn />
        <h3 className={H3 + " mt-[18px]"}>{noun + " colors"}</h3>
        <ColorFields from={kit} />
        <PaletteGrid onPick={(i) => ed.run("palette:" + i)} />
        <hr className={RULE} />
        <SponsorControls from={kit} onAction={ed.run} others={profiles.filter((e) => isBrand(e) !== ad)} firstInColumn />
      </div>
    </>
  );
}

export function KitFooter({ ed, ad, inEditor }: Runner & { ad: boolean; inEditor: boolean }) {
  return (
    <>
      <StudioButton kind="plain" onClick={() => ed.run(inEditor ? "dismiss" : "samples")} className="gs-max-760:text-[.825rem]">
        {inEditor ? "Cancel" : ad ? "Use sample brands" : "Use sample teams"}
      </StudioButton>
      <span className="flex-1" />
      <StudioButton kind="btn" tone="primary" onClick={() => ed.run("applyKit")} className={SHEET_BUTTON}>
        <Icon name="check" size={18} />
        {inEditor ? "Save & apply" : "Apply to library"}
      </StudioButton>
    </>
  );
}

// ".bigPhone button": an invisible button over a part of the drawn phone; it shows only when reached by keyboard.
const PHONE_BUTTON = "absolute opacity-0 disabled:opacity-0 focus-visible:bg-transparent focus-visible:opacity-100 focus-visible:[outline:3px_solid_#6eabff]";

// "Mobile preview": the offer's phone screen at full size, with its button and back arrow working as in the
// app (a simulation: nothing is claimed), a state picker and Reset.
export function DemoBody({ ed }: Runner) {
  useSyncExternalStore(ed.subscribe, ed.getSnapshot, ed.getSnapshot);
  // The editor copies its canvas onto this one every time it paints.
  useEffect(() => {
    ed.preview();
  }, [ed]);
  if (!ed.D) return null;
  const state = ed.phoneState;
  return (
    <>
      <div className="relative mx-auto mt-[3px] mb-[12px] aspect-[390/848] h-auto w-[min(390px,calc((96dvh-177px)*.4599))] max-w-full min-w-[min(230px,90vw)] overflow-hidden rounded-[10.4%/4.8%] bg-[#05080d] [box-shadow:0_0_0_2px_#191e24,0_8px_19px_#101d3714]">
        <canvas id="mobileArt" width={1170} height={2544} aria-label="Partner Offer mobile screen" className="block size-full max-w-none" />
        <StudioButton aria-label="Back" onClick={() => ed.run("demoBack")} className={PHONE_BUTTON + " top-[7.6%] left-[2%] h-[6%] w-[16%]"} />
        <StudioButton aria-label={ed.demoControls() || "Claim Offer"} disabled={state === "expired"} onClick={() => ed.run("demoTap")} className={PHONE_BUTTON + " bottom-[5%] left-[4%] h-[5.8%] w-[92%]"} />
      </div>
      <div className="flex items-center justify-center gap-[9px]">
        <Pick id="demoState" values={phoneStates} value={state} ariaLabel="Demo state" className="min-h-[34px]" onChange={() => {}} uncontrolled />
        <StudioButton kind="btn" small onClick={() => ed.run("mobileReset")}>
          <Icon name="undo" size={18} />
          Reset
        </StudioButton>
      </div>
      <p role="status" className="mt-[7px] text-center text-[13px] text-[#58616e]">
        Simulation only. No offer will be claimed or redeemed.
      </p>
    </>
  );
}
