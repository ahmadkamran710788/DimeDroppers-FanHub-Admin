"use client";

import { memo, useLayoutEffect } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import type { CampaignEditorController } from "@/components/super-admin/graphics-studio/campaign-editor/controller";
import { LogoFields } from "@/components/super-admin/graphics-studio/campaign-editor/dialogs";
import { AllColors, DOUBLE, HEADING, IconButton, LABEL, NOTE, NumberField, RangeField, RULE, SavedOfferPicker, SelectField, TextField, UploadButton } from "@/components/super-admin/graphics-studio/campaign-editor/fields";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { cn } from "@/utils/cn";
import { catalog, eventNames, fonts, galleryPhotos, palettes, verificationFor } from "@/utils/graphics-studio/campaigns";
import { isPO } from "@/utils/graphics-studio/library";
import { routes } from "@/utils/routes";

interface PaneProps {
  ed: CampaignEditorController;
}

// The sports the backend offers (the studio's own list until they load), and the design's own if it isn't one.
function sportOptions(ed: CampaignEditorController) {
  const listed = ed.host.templateOptions?.sports.map((o): [string, string] => [o.value, o.label]) ?? [...new Set(catalog.map((c) => c.sport))].sort().map((x): [string, string] => [x, x]);
  if (!listed.some(([v]) => v === ed.D.sport)) listed.push([ed.D.sport, ed.D.sport]);
  return Object.fromEntries(listed);
}
// A kind's fan actions as the backend names them, else the studio's own.
function activityOptions(ed: CampaignEditorController, fallback: Record<string, string>) {
  const kind = ed.host.templateOptions?.kinds.find((k) => k.studioId === ed.D.id);
  return kind?.activities.length ? Object.fromEntries(kind.activities.map((a) => [a.value, a.label])) : fallback;
}
// The arcade game an arcade round plays (the backend needs one to publish).
function ArcadeField({ ed }: PaneProps) {
  if (ed.D.activity !== "arcade") return null;
  const games = ed.host.templateOptions?.arcadeGames ?? [];
  return <SelectField k="arcadeGame" label="Arcade game" options={{ "": "Choose a game", ...Object.fromEntries(games.map((g) => [g.value, g.label])) }} from={ed.D} />;
}

// "Text": the banner's words and type, then the copy shown on the phone.
function TextPane({ ed }: PaneProps) {
  const D = ed.D;
  return (
    <>
      <h3 className={HEADING}>Banner text</h3>
      <TextField k="brand" label="Sponsor name" max={38} from={D} />
      <TextField k="headline" label="Headline" max={27} from={D} />
      <TextField k="accentLine" label="Accent line" max={27} from={D} />
      <SelectField k="font" label="Typeface" options={fonts} from={D} />
      <RangeField k="scale" label="Text size" min={65} max={117} from={D} />
      <RangeField k="tilt" label="Angle" min={-8} max={3} unit="°" from={D} />
      <RangeField k="offset" label="Vertical offset" min={-90} max={63} unit="" from={D} />
      <hr className={RULE} />
      <h3 className={HEADING}>Mobile copy</h3>
      <TextField k="name" label="Campaign title" max={65} from={D} />
      <TextField k="description" label="Description" max={300} area from={D} />
      <TextField k="cta" label="Button label" max={38} from={D} />
      <IconButton icon="sliders" onClick={() => ed.run("pane:Setup")}>
        Edit campaign details
      </IconButton>
    </>
  );
}

// "Colors": the four colours, six presets, the overlay's strength, and the sponsor's branding.
function ColorsPane({ ed }: PaneProps) {
  const D = ed.D;
  return (
    <>
      <h3 className={HEADING}>Campaign colors</h3>
      <AllColors from={D} />
      <span className={LABEL}>Presets</span>
      <div className="flex flex-wrap gap-[9px]">
        {palettes.map((s, i) => (
          <StudioButton key={i} aria-label={"Palette " + (i + 1)} onClick={() => ed.run("palette:" + i)} className="flex gap-0 overflow-hidden rounded-[20px] [box-shadow:0_0_0_1px_#0001] [&:hover]:[outline:2px_solid_#91a7fc] [&:hover]:outline-offset-[2px]">
            {s.split(" ").map((c) => (
              <i key={c} className="h-[30px] w-[20px]" style={{ background: c }} />
            ))}
          </StudioButton>
        ))}
      </div>
      <RangeField k="shade" label="Overlay strength" min={0} max={100} from={D} />
      <hr className={RULE} />
      <h3 className={HEADING}>Sponsor branding</h3>
      <IconButton icon="palette" onClick={() => ed.run("kits")}>
        Brand kits
      </IconButton>
      <LogoFields ed={ed} from={D} />
    </>
  );
}

// "Media": an uploaded photo or video and its crop, the photo library, and the sponsor's logo.
function MediaPane({ ed }: PaneProps) {
  const D = ed.D;
  return (
    <>
      <h3 className={HEADING}>Banner media</h3>
      <UploadButton kind="media" title={D.upload ? "Replace photo or video" : "Upload photo or video"} sub="Images up to 12 MB · MP4, MOV or WebM up to 40 MB" onClick={() => ed.run("upload:media")} />
      {D.upload && (
        <div className="flex items-center justify-between gap-[10px]">
          <span className={NOTE}>{D.upload.name || "Uploaded media"}</span>
          <StudioButton kind="iconbtn" title="Remove media" aria-label="Remove media" onClick={() => ed.run("dropMedia")}>
            <Icon name="trash" />
          </StudioButton>
        </div>
      )}
      <RangeField k="zoom" label="Zoom" min={100} max={250} from={D} />
      <RangeField k="position" label="Horizontal position" min={0} max={100} from={D} />
      <RangeField k="vertical" label="Vertical position" min={0} max={100} from={D} />
      <RangeField k="shade" label="Overlay strength" min={0} max={100} from={D} />
      <IconButton icon="reset" small onClick={() => ed.run("center")}>
        Reset crop
      </IconButton>
      <hr className={RULE} />
      <h3 className={HEADING}>Photo library</h3>
      <div className="grid grid-cols-[repeat(3,1fr)] gap-[8px]">
        {Object.entries(galleryPhotos).map(([k, s]) => (
          <StudioButton key={k} aria-label={s} onClick={() => ed.run("photo:" + k)} className={cn("relative block w-full [aspect-ratio:1/.83]", !D.upload && D.asset === k && "[outline:2px_solid_#2559ee] outline-offset-[2px]")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a library photo, cropped by CSS as in the original */}
            <img src={routes.ui.superAdmin.graphicsStudioAsset("assets/" + k + ".webp")} alt={s} className="absolute inset-0 block size-full max-w-none rounded-[8px] object-cover align-baseline" />
          </StudioButton>
        ))}
      </div>
      <hr className={RULE} />
      <h3 className={HEADING}>Sponsor logo</h3>
      <LogoFields ed={ed} from={D} />
    </>
  );
}

// "Setup": what the fan must do (it depends on the kind of campaign), the completion rule, and the details
// shown on the phone.
function SetupPane({ ed }: PaneProps) {
  const d = ed.D, id = d.id;
  // The Partner Offers saved in this browser, as "benefit · sponsor", for the reference fields.
  const offers = [...new Set(ed.host.saved.filter((x) => isPO(x.data)).map(({ data }) => [data.text.benefit, data.brand.school].filter(Boolean).join(" · ").slice(0, 70)))];
  let title = "Activity";
  let sub;
  const remove = (action: string, label: string) => (
    <StudioButton kind="iconbtn" title={label} aria-label={label} onClick={() => ed.run(action)}>
      <Icon name="trash" />
    </StudioButton>
  );
  if (d.choices.length) {
    // A question with choices: trivia, a survey, a prediction (two teams, fixed) or a ballot.
    const fixed = d.group === "Predictions";
    title = fixed ? "Matchup" : d.group === "Voting" ? "Ballot" : "Question";
    sub = (
      <>
        <TextField k="prompt" label="Prompt" max={160} area from={d} />
        {d.choices.map((_, i) => (
          <div key={i} className="flex items-end gap-[4px]">
            <TextField k={"choices." + i} label={(fixed ? "Team " : "Option ") + (i + 1)} max={60} from={d} className="flex-1" />
            {!fixed && d.choices.length > 2 && remove("removeChoice:" + i, "Remove option " + (i + 1))}
          </div>
        ))}
        {!fixed && d.choices.length < 6 && (
          <IconButton icon="plus" onClick={() => ed.run("addChoice")}>
            Add option
          </IconButton>
        )}
        {id === "trivia" && <SelectField k="correct" label="Correct answer" options={Object.fromEntries(d.choices.map((_, i) => [i, "Option " + (i + 1)]))} from={d} />}
      </>
    );
  } else if (d.stops.length) {
    // A quest's stops, or a passport's locations.
    const pass = id === "passport";
    title = pass ? "Passport locations" : "Quest stops";
    sub = (
      <>
        {!pass && (
          <label className="flex items-center gap-[7px] text-[14px]">
            <input type="checkbox" data-key="ordered" defaultChecked={d.ordered} className="size-[17px] cursor-pointer accent-[#2559ee] [margin:3px_3px_3px_4px]" />
            Complete stops in order
          </label>
        )}
        <div className="grid gap-[12px]">
          {d.stops.map((s, i) => (
            <div key={i} className="grid gap-[10px] rounded-[12px] border border-solid border-[#e0e3ea] bg-[#f9fafd] p-[12px]">
              <div className="flex items-center gap-[10px]">
                <strong className={cn(LABEL, "min-w-0 flex-1")}>{(pass ? "Location " : "Stop ") + (i + 1)}</strong>
                {i > 0 && (
                  <StudioButton kind="plain" onClick={() => ed.run("move:" + i)} className="px-0 py-[3px]">
                    Move up
                  </StudioButton>
                )}
                {d.stops.length > 2 && (
                  <StudioButton kind="iconbtn" title={"Remove stop " + (i + 1)} aria-label={"Remove stop " + (i + 1)} onClick={() => ed.run("removeStop:" + i)} className="h-[27px] w-[28px]">
                    <Icon name="trash" />
                  </StudioButton>
                )}
              </div>
              <TextField k={"stops." + i + ".0"} label="Title" max={64} from={d} />
              {!pass && <SelectField k={"stops." + i + ".1"} label="Activity" options={eventNames} from={d} />}
              {["claim", "redeem"].includes(s[1] as string) && <SavedOfferPicker reference={"stops." + i + ".2"} offers={offers} />}
              <TextField k={"stops." + i + ".2"} label={pass ? "Location reference" : "Activity reference"} max={75} from={d} />
            </div>
          ))}
        </div>
        {d.stops.length < 10 && (
          <IconButton icon="plus" onClick={() => ed.run("addStop")}>
            {pass ? "Add location" : "Add stop"}
          </IconButton>
        )}
        <NumberField k="stepPoints" label="Dimes per stop" min={0} max={100000} from={d} />
        <span className={NOTE} id="bonus">
          {ed.bonusTextValue()}
        </span>
      </>
    );
  } else if (d.count) {
    title = id === "streak" ? "Consecutive activities" : "Milestone target";
    sub = (
      <>
        <SelectField k="activity" label="Activity" options={activityOptions(ed, { checkin: "Check in", view: "Watch a clip", predict: "Submit a prediction", vote: "Cast a vote", arcade: "Finish an arcade round" })} from={d} />
        <ArcadeField ed={ed} />
        <div className={DOUBLE}>
          <NumberField k="count" label="Required" min={2} max={20} from={d} />
          <SelectField k="unit" label="Count by" options={{ game: "Game", day: "Day", week: "Week" }} from={d} />
        </div>
        <TextField k="target" label="Event series" from={d} />
      </>
    );
  } else {
    sub = (
      <>
        {id === "offer" && (
          <>
            <SelectField k="activity" label="Offer action" options={{ claim: "Claim an offer", redeem: "Redeem an offer" }} from={d} />
            <SavedOfferPicker reference="target" offers={offers} />
          </>
        )}
        {id === "engagement" && (
          <>
            <SelectField k="activity" label="Fan action" options={activityOptions(ed, { follow: "Follow a Fan Hub", vote: "Cast a vote", predict: "Make a prediction", arcade: "Complete an arcade round" })} from={d} />
            <ArcadeField ed={ed} />
          </>
        )}
        {id === "content" && <RangeField k="threshold" label="Minimum playback" min={10} max={100} from={d} />}
        <TextField k="target" label={({ offer: "Offer", engagement: "Fan Hub or activity", content: "Clip reference", checkin: "Location" } as Record<string, string>)[id] || "Target"} from={d} />
      </>
    );
  }
  return (
    <>
      <h3 className={HEADING}>{title}</h3>
      {sub}
      <div className="rounded-[10px] bg-[#f0f5ff] p-[14px] text-[13px] leading-[1.5] text-[#455876]">
        <strong className="mb-[6px] flex items-center gap-[6px] text-[14px] font-bold text-[#214899]">
          <Icon name="shield" size={18} />
          Completion rule
        </strong>
        <span id="rule">{verificationFor(d)}</span>
      </div>
      <hr className={RULE} />
      <h3 className={HEADING}>Mobile details</h3>
      <div className={DOUBLE}>
        <NumberField k="points" label="Total Dimes" from={d} />
        <TextField k="end" label="Ends" max={40} from={d} />
      </div>
      <TextField k="reward" label="Reward details" max={120} area from={d} />
      <TextField k="cta" label="Button label" max={38} from={d} />
      <SelectField k="sport" label="Sport" options={sportOptions(ed)} from={d} />
      <hr className={RULE} />
      <h3 className={HEADING}>For sponsors</h3>
      <NumberField k="runDays" label="Runs for (days)" min={1} max={365} from={d} />
      <span className={NOTE}>A sponsor&apos;s campaign from this template runs this many days after it goes live.</span>
      {/* Whether this template can be published as it stands; the editor keeps the text up to date. */}
      <div id="live" data-ok={ed.live.canPublish} aria-live="polite" className="rounded-[10px] p-[14px] text-[13px] leading-[1.5] data-[ok=false]:bg-[#fff6e5] data-[ok=false]:text-[#7a5200] data-[ok=true]:bg-[#e9f7f1] data-[ok=true]:text-[#0d6b4b]">
        {ed.liveText}
      </div>
    </>
  );
}

interface PanelProps extends PaneProps {
  // Changes when the form must be made anew from the design (the original's panel()).
  version: number;
  keep: boolean;
}

// The form under the four tabs. It is made anew only when the editor asks (a tab opens, an undo, a list
// changes), not on every keystroke: the controls keep what the user typed in between, as in the original.
function Panel({ ed, version, keep }: PanelProps) {
  useLayoutEffect(() => ed.afterPanel(keep), [ed, version, keep]);
  const Pane = { Text: TextPane, Colors: ColorsPane, Media: MediaPane, Setup: SetupPane }[ed.tab];
  return (
    <div
      data-gs-panel
      className="grid grid-cols-[100%] gap-[16px] overflow-y-auto px-[22px] pt-[23px] pb-[42px] [align-content:start] [scrollbar-width:thin] gs-max-1150:px-[17px] gs-max-790:overflow-visible gs-max-790:px-[max(19px,calc((100vw-530px)/2))] gs-max-790:pt-[17px] gs-max-790:pb-[48px]"
    >
      <Pane key={version} ed={ed} />
    </div>
  );
}

export default memo(Panel);
