"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import type { CampaignEditorController } from "@/components/super-admin/graphics-studio/campaign-editor/controller";
import { AllColors, FIELD, IconButton, NOTE, SelectField, TextField, UPLOAD_ZONE, UploadButton } from "@/components/super-admin/graphics-studio/campaign-editor/fields";
import Phone from "@/components/super-admin/graphics-studio/campaign-editor/phone";
import { ACTIONS, CHOICE, CHOICE_ICON, CHOICE_SMALL, DIALOG_TEXT } from "@/components/super-admin/graphics-studio/dialog";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { cn } from "@/utils/cn";
import { symbols, type CampaignKitData } from "@/utils/graphics-studio/campaigns";
import type { IconName } from "@/utils/graphics-studio/icons";

// What the campaign editor puts in the studio's dialog. Each is the body the original writes for that dialog;
// a button runs one of the editor's actions by name, as its data-act does there.

interface Ed {
  ed: CampaignEditorController;
}
// Anything that runs an action by its name: the editor, or the library for a card's menu.
interface Runner {
  ed: { run: (name: string) => void };
}

// ".choice": a wide button with an icon, a title and an optional second line.
export function Choice({ icon, title, desc, onClick }: { icon: IconName; title: string; desc?: string; onClick: () => void }) {
  return (
    <StudioButton onClick={onClick} className={CHOICE}>
      <Icon name={icon} size={21} className={CHOICE_ICON} />
      <span>
        {title}
        {desc && <small className={CHOICE_SMALL}>{desc}</small>}
      </span>
    </StudioButton>
  );
}

// A sponsor's logo: the upload box and the drawn marks, or the current logo with Replace and Remove.
export function LogoFields({ ed, from }: Ed & { from: { logo: Blob | null } }) {
  if (from.logo)
    return (
      <>
        <StudioButton onClick={() => ed.run("upload:logo")} className={UPLOAD_ZONE}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the uploaded logo, shown from the file itself */}
          <img id="logoview" alt="Current logo" className="max-h-[58px] max-w-[90%] object-contain align-baseline" />
          Replace logo
        </StudioButton>
        <IconButton icon="trash" small onClick={() => ed.run("dropLogo")}>
          Remove logo
        </IconButton>
      </>
    );
  return (
    <>
      <UploadButton kind="logo" title="Upload logo" sub="PNG, JPEG or WebP" onClick={() => ed.run("upload:logo")} />
      <SelectField k="symbol" label="Sponsor mark" options={symbols} from={from} />
    </>
  );
}

// A question with Cancel and one button (red, or blue for a step that isn't destructive, like Publish).
export function ConfirmBody({ ed, text, action, button, tone = "danger", cancel = "Cancel" }: Runner & { text: string; action: string; button: string; tone?: "danger" | "primary"; cancel?: string }) {
  return (
    <>
      <p className={DIALOG_TEXT}>{text}</p>
      <div className={ACTIONS}>
        <IconButton onClick={() => ed.run("close")}>{cancel}</IconButton>
        <IconButton tone={tone} onClick={() => ed.run(action)}>
          {button}
        </IconButton>
      </div>
    </>
  );
}

export function SaveChangesBody({ ed }: Ed) {
  return (
    <>
      <p className={DIALOG_TEXT}>{ed.template ? "Save your changes to this template before returning to the gallery." : "Save this campaign as a new draft template before returning to the gallery."}</p>
      <div className={ACTIONS}>
        <IconButton onClick={() => ed.run("discard")}>Discard changes</IconButton>
        <IconButton icon="save" tone="primary" onClick={() => ed.run("saveClose")}>
          Save and close
        </IconButton>
      </div>
    </>
  );
}

// The saved brand kits: use one, change or delete it, go back to the template's own branding, or make one.
export function BrandKitsBody({ ed }: Ed) {
  return (
    <>
      <p className={DIALOG_TEXT}>Use one sponsor name, logo and palette across campaigns, brands and Partner Offers. Saved designs keep their own branding.</p>
      {ed.kits.map((k) => {
        const active = ed.activeKit === k.id;
        return (
          <div key={k.id} className="flex items-center gap-[8px]">
            <StudioButton onClick={() => ed.run("useKit:" + k.id)} className={cn(CHOICE, "min-w-0 flex-1 ![justify-content:space-between]", active && "border-[color:var(--gs-blue)] bg-[#f5f8ff] [&:hover]:border-[color:var(--gs-blue)] [&:hover]:bg-[#f5f8ff]")}>
              <span className="flex items-center pl-[4px]">
                {[k.data.base, k.data.accent, k.data.button].map((color, i) => (
                  <i key={i} className="-ml-[4px] block size-[19px] rounded-[50%] border border-solid border-[#ffffff95]" style={{ background: color }} />
                ))}
              </span>
              <span className="min-w-0 flex-1">{k.name}</span>
              {active && <Icon name="check" className={CHOICE_ICON} />}
            </StudioButton>
            <StudioButton kind="iconbtn" title={"Edit " + k.name} aria-label={"Edit " + k.name} onClick={() => ed.run("editKit:" + k.id)}>
              <Icon name="edit" />
            </StudioButton>
            <StudioButton kind="iconbtn" title={"Delete " + k.name} aria-label={"Delete " + k.name} onClick={() => ed.run("delKit:" + k.id)}>
              <Icon name="trash" />
            </StudioButton>
          </div>
        );
      })}
      {ed.activeKit && (
        <IconButton icon="reset" onClick={() => ed.run("useKit:")}>
          Use template branding
        </IconButton>
      )}
      <IconButton icon="plus" tone="primary" onClick={() => ed.run("newKit")}>
        Create from this design
      </IconButton>
      <span className={NOTE}>Kits are stored in this browser.</span>
    </>
  );
}

// A brand kit's name, four colours and logo.
export function BrandKitForm({ ed, draft }: Ed & { draft: CampaignKitData }) {
  useEffect(() => ed.showKitLogo(), [ed, draft.logo]);
  return (
    <>
      <div className={FIELD}>
        <TextField k="brand" label="Brand name" max={38} from={draft} />
      </div>
      <AllColors from={draft} />
      <LogoFields ed={ed} from={draft} />
      <div className={ACTIONS}>
        <IconButton onClick={() => ed.run("kits")}>Cancel</IconButton>
        <IconButton icon="check" tone="primary" onClick={() => ed.run("saveKit")}>
          Save and apply
        </IconButton>
      </div>
    </>
  );
}

export function ExportMenuBody({ ed }: Ed) {
  return (
    <>
      <Choice icon="image" title="Banner PNG" desc="1440 × 810 · Current frame" onClick={() => ed.run("out:png")} />
      <Choice icon="layers" title="Transparent overlay" desc="Text, logo and color effects on transparency" onClick={() => ed.run("out:overlay")} />
      {ed.D.upload?.type.startsWith("video/") && <Choice icon="video" title="Video banner" desc="Muted clip · MP4 or WebM, depending on browser" onClick={() => ed.run("out:video")} />}
      <Choice icon="folder" title="Mobile project ZIP" desc="Editable project, assets, JSON, mobile component and interactive preview" onClick={() => ed.run("out:zip")} />
      <Choice icon="download" title="Campaign JSON" desc="Configuration and verification rules only" onClick={() => ed.run("out:json")} />
      <span className={NOTE}>Use Open project to edit a single campaign ZIP again. The ZIP includes original uploads.</span>
    </>
  );
}

// The spinner and line of text while files are being made; the export writes its progress into #progress.
export function ProgressBody() {
  return (
    <div className="flex items-center gap-[10px]">
      <div className="size-[24px] animate-[twirl_.65s_linear_infinite] rounded-[50%] border-[3px] border-solid border-[#dde6ff] border-t-[color:var(--gs-blue)]" />
      <span id="progress">Preparing files…</span>
    </div>
  );
}

export function ExportUnavailableBody({ ed, text }: Runner & { text: string }) {
  return (
    <>
      <p className={DIALOG_TEXT}>{text}</p>
      <IconButton onClick={() => ed.run("close")}>Back to studio</IconButton>
    </>
  );
}

// The full-size phone. Its mobile view starts when the dialog's box is on the page; Restart puts it back to
// its first screen.
export function PreviewBody({ ed }: Ed) {
  const restart = useRef<() => void>(undefined);
  useLayoutEffect(() => {
    const box = document.getElementById("fullphone");
    if (box) restart.current = ed.startPreview(box).reset;
  }, [ed]);
  return (
    <>
      <div className="flex h-[min(805px,calc(94dvh-110px))] justify-center gs-max-670:h-[calc(100dvh-102px)]">
        <Phone id="fullphone" inDialog />
      </div>
      <div className="flex items-center justify-between gap-[10px] gs-max-670:bg-[#131722] gs-max-670:px-[14px] gs-max-670:py-[7px]">
        <span className={cn(NOTE, "gs-max-670:text-[#cfd4df]")}>Preview only · No live submissions</span>
        <IconButton icon="reset" small onClick={() => restart.current?.()} className="gs-max-670:min-h-[33px] gs-max-670:text-[#18202a]">
          Restart
        </IconButton>
      </div>
    </>
  );
}
