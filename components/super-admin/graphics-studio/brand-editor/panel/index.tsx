"use client";

import { memo } from "react";
import type { BrandEditorController, BrandPane } from "@/components/super-admin/graphics-studio/brand-editor/controller";
import { Area, BrandControls, ColorFields, DUO, DUO_BRAND, H3, HINT, Holder, LogoControl, PaletteGrid, PickField, Range, RULE, SponsorControls, Toggle } from "@/components/super-admin/graphics-studio/brand-editor/fields";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { cn } from "@/utils/cn";
import { Brands } from "@/utils/graphics-studio/brands";
import { Catalog } from "@/utils/graphics-studio/catalog";
import type { IconName } from "@/utils/graphics-studio/icons";
import { isBrand, isPO } from "@/utils/graphics-studio/library";
import { BrandQR } from "@/utils/graphics-studio/qr";
import type { KitRecord } from "@/utils/graphics-studio/store";
import type { Design } from "@/utils/graphics-studio/types";
import { routes } from "@/utils/routes";

// The form beside the canvas in the Brands, Sports and Partner Offers editor: one pane per tool (Text, Media,
// Events, Branding, Colors, Sponsor or Partner, Offer), as the original's paneContents() writes them. It is
// made anew every time the editor calls sidebar(), and not in between, so its fields keep what was typed.

const asset = routes.ui.superAdmin.graphicsStudioAsset;
const HEADINGS: Record<BrandPane, string> = { Text: "Text & details", Media: "Photos & video", Events: "Schedule events", Branding: "School branding", Colors: "School colors", Sponsor: "Sponsor", Offer: "" };
const SPORT_FONTS = { pack: "Pack default", block: "Bebas Neue", narrow: "Oswald", speed: "Barlow Condensed Italic", bold: "Montserrat", serif: "Bodoni Moda Italic", script: "Caveat" };
const BRAND_FONTS = { pack: "Pack default", geo: "Space Grotesk", book: "Fraunces", block: "Bebas Neue", narrow: "Oswald", speed: "Barlow Condensed Italic", bold: "Montserrat", serif: "Bodoni Moda Italic", script: "Caveat" };
const OFFER_FONTS = { pack: "Layout default", block: "Bebas Neue", narrow: "Oswald", speed: "Barlow Condensed Italic", bold: "Montserrat", geo: "Space Grotesk", book: "Fraunces", script: "Caveat" };
const CASES = { pack: "Pack default", typed: "As typed" };
// The original spaces these by what comes before them (".hint+.field", ".btn.full+hr", "h3+.field" …).
const AFTER = "mt-[18px]", AFTER_H3 = "mt-[13px]";
// The sample athletes, in the order of their photo on the two sheets.
const photoList = Catalog.teams.slice().sort((a, b) => (a[7] as number) - (b[7] as number));

interface PaneProps {
  ed: BrandEditorController;
  D: Design;
  // Every h3 in a Partner Offer's panel has 14px under it.
  h3: string;
  profiles: KitRecord[];
}

// ".btn.full", with its icon.
function Full({ ed, action, label, icon, subtle, className }: { ed: BrandEditorController; action: string; label: string; icon: IconName; subtle?: boolean; className?: string }) {
  return (
    <StudioButton kind="btn" tone={subtle ? "subtle" : undefined} full onClick={() => ed.run(action)} className={className}>
      <Icon name={icon} size={18} />
      {label}
    </StudioButton>
  );
}

// "Page 2 of 5" with its arrows; `foot` is the one under the canvas, which is smaller.
export function PageControls({ ed, foot }: { ed: BrandEditorController; foot?: boolean }) {
  const D = ed.D as Design;
  const arrow = cn("h-[30px] max-w-[45px] min-w-[28px]", foot && "w-[29px] gs-max-760:size-[24px] gs-max-760:[&>svg]:h-[14px]");
  return (
    <div className={cn("flex h-[38px] items-center justify-between gap-[5px] rounded-[9px] border border-solid border-[#d8dee9] bg-white px-[6px] py-0 text-[.835rem] leading-none whitespace-nowrap text-[#475065] [box-shadow:0_1px_5px_#1823390b]", foot && "gs-max-760:h-[30px] gs-max-760:gap-[2px] gs-max-760:px-[4px] gs-max-760:text-[.78rem]")}>
      <StudioButton kind="iconbtn" title="Previous page" aria-label="Previous page" onClick={() => ed.run("prev")} className={arrow}>
        <Icon name="back" />
      </StudioButton>
      <span>{`Page ${D.page + 1} of ${ed.pages()}`}</span>
      <StudioButton kind="iconbtn" title="Next page" aria-label="Next page" onClick={() => ed.run("next")} className={arrow}>
        <Icon name="next" />
      </StudioButton>
    </div>
  );
}

// The two typography dropdowns of a Brands or Sports design.
function Typography({ D, h3, fonts }: { D: Design; h3: string; fonts: Record<string, string> }) {
  return (
    <>
      <h3 className={h3}>Typography</h3>
      <PickField label="Headline font" id="font" values={fonts} value={D.font} ariaLabel="Headline font" className={AFTER_H3} />
      <PickField label="Letter case" id="caseStyle" values={CASES} value={D.caseStyle} ariaLabel="Letter case" />
    </>
  );
}

// Text for a Sports design: the fields its kind of graphic has (game day, score, schedule, award, signing, event).
function SportsText({ ed, D, h3 }: PaneProps) {
  const k = D.k;
  const labels: Record<string, string> = {
    sport: "Sport or program",
    title: ["Headline", "Score status", "Heading", "Heading", "Heading", "Award title", "Headline", "Headline"][k],
    versus: "Matchup",
    opponent: "Opponent",
    date: "Date",
    time: "Time",
    venue: "Venue",
    ours: "Our score",
    theirs: "Their score",
    note: "Game details",
    period: ["", "", "Date", "Week of", "Season"][k],
    athlete: "Athlete name",
    position: "Number or position",
    stats: "Recognition or stats",
    college: "College or program",
    year: "Class year",
  };
  const f = (n: string, className?: string, inputClassName?: string) => <Holder path={"text." + n} label={labels[n]} from={D} maxLength={n === "ours" || n === "theirs" ? 5 : n === "versus" ? 6 : 60} className={className} inputClassName={inputClassName} />;
  const SCORE = "text-center text-[1.74rem] leading-[1.15] font-bold gs-max-760:text-[1rem]";
  const schedule = Catalog.schedule(k);
  return (
    <>
      {f("title")}
      {k === 1 && (
        <div className="mx-0 mt-[12px] mb-[18px] flex items-center gap-[5px]">
          {["Q1", "Halftime", "Q3", "Final Score"].map((x) => (
            <StudioButton key={x} onClick={() => ed.run("status:" + x)} className="min-h-[32px] flex-1 rounded-[7px] bg-[#eff2f8] p-[4px] text-[.82rem] font-[550] gs-max-960:text-[.78rem] [&:hover]:bg-[#e1eaff] [&:hover:not(:disabled)]:text-[#2449ce]">
              {x}
            </StudioButton>
          ))}
        </div>
      )}
      {k === 0 && (
        <>
          <div className={DUO_BRAND}>
            {f("opponent")}
            {f("versus")}
          </div>
          <div className={DUO}>
            {f("date")}
            {f("time")}
          </div>
          {f("venue")}
        </>
      )}
      {k === 1 && (
        <>
          <div className={DUO}>
            {f("ours", undefined, SCORE)}
            {f("theirs", undefined, SCORE)}
          </div>
          <Holder path="brand.team" label="Our team" from={D} maxLength={45} />
          {f("opponent")}
          {f("note")}
        </>
      )}
      {(k === 5 || k === 6) && (
        <>
          {f("athlete")}
          {k === 6 ? (
            <>
              {f("college")}
              {f("year")}
            </>
          ) : (
            f("stats")
          )}
          {f("position")}
        </>
      )}
      {k === 7 && (
        <>
          <div className={DUO}>
            {f("date")}
            {f("time")}
          </div>
          {f("venue")}
          <Area path="text.body" label="Message" from={D} rows={3} maxLength={120} />
        </>
      )}
      {schedule && (
        <>
          {f("period")}
          <Full ed={ed} action="pane:Events" label={`Edit events (${D.rows.length})`} icon="calendar" subtle />
        </>
      )}
      {f("sport", schedule ? AFTER : undefined)}
      <hr className={RULE} />
      <Typography D={D} h3={h3} fonts={SPORT_FONTS} />
      {k === 1 && (
        <>
          <hr className={RULE} />
          <LogoControl path="opponentLogo" title="Opponent logo" from={D} onAction={ed.run} />
        </>
      )}
    </>
  );
}

// Text for a brand graphic.
function BrandText({ ed, D, h3 }: PaneProps) {
  return (
    <>
      <Full ed={ed} action="convert" label="Create mobile offer" icon="phone" subtle />
      <p className={HINT}>Create a separate mobile copy using this artwork’s media, text and branding.</p>
      <Holder path="text.eyebrow" label="Campaign label" from={D} maxLength={36} className={AFTER} />
      <Holder path="text.title" label="Headline or offer" from={D} maxLength={55} />
      <Area path="text.body" label="Message" from={D} rows={3} maxLength={115} />
      <Full ed={ed} action="pane:Offer" label="Offer, link & QR code" icon="tag" subtle />
      <hr className={cn(RULE, AFTER)} />
      <Typography D={D} h3={h3} fonts={BRAND_FONTS} />
      <p className={HINT}>Sample businesses and offers are fictional. Replace the details with approved copy before sharing.</p>
    </>
  );
}

// Text for a Partner Offer: the banner's lines and the heading and description under it.
function OfferText({ ed, D, h3 }: PaneProps) {
  return (
    <>
      <h3 className={h3}>Banner</h3>
      <Holder path="text.line1" label="First line" from={D} maxLength={28} className={AFTER_H3} />
      <div className={DUO}>
        <Holder path="text.line2" label="Second line" from={D} maxLength={18} />
        <Holder path="text.highlight" label="Accent words" from={D} maxLength={18} />
      </div>
      <PickField label="Banner font" id="font" values={OFFER_FONTS} value={D.font} ariaLabel="Banner font" />
      <hr className={RULE} />
      <h3 className={h3}>Offer heading</h3>
      <Holder path="text.titleAccent" label="Highlighted name" from={D} maxLength={38} placeholder={D.brand.school} className={AFTER_H3} />
      <Holder path="text.title" label="Offer title" from={D} maxLength={50} />
      <Area path="text.body" label="Description" from={D} rows={3} maxLength={110} />
      <Full ed={ed} action="pane:Offer" label="Edit benefit & terms" icon="tag" subtle />
    </>
  );
}

// Offer for a brand graphic: the call to action, promo code, link (drawn as a QR code) and small print.
function BrandOffer({ ed, D }: PaneProps) {
  const url = D.text.url.trim();
  return (
    <>
      <Holder path="text.cta" label="Call to action" from={D} maxLength={35} placeholder="Shop now" />
      <Holder path="text.code" label="Promo code" from={D} maxLength={18} placeholder="Optional" />
      <Holder path="text.url" label="Offer or affiliate link" from={D} type="url" maxLength={240} placeholder="https://…" />
      <p id="qrHint" aria-live="polite" className={HINT} style={url && !BrandQR(url) ? { color: "#9a301a" } : undefined}>
        {ed.linkHint()}
      </p>
      <Area path="text.terms" label="Details, dates or disclosure" from={D} rows={3} maxLength={125} className={AFTER} />
      <hr className={RULE} />
      <p className={HINT}>Enter the brand’s approved offer and terms. The QR code opens your link. Your affiliate provider handles tracking and redemption.</p>
    </>
  );
}

// Offer for a Partner Offer: what the ticket says, its terms, buttons, code and link, and the way to a challenge.
function MobileOffer({ ed, D, h3 }: PaneProps) {
  return (
    <>
      <PickField label="Offer type" id="channel" values={{ "16": "Game day", "17": "Affiliate" }} value={D.k} ariaLabel="Offer type" />
      <Holder path="text.benefit" label="Benefit" from={D} maxLength={25} placeholder="$300 OFF" />
      <Holder path="text.qualifier" label="Applies to" from={D} maxLength={44} />
      <Area path="text.terms" label="Terms and eligibility" from={D} rows={5} maxLength={454}>
        <span id="termsNote" aria-live="polite" className={HINT}>
          One item per line, up to five. Include dates, restrictions and any affiliate disclosure.
        </span>
      </Area>
      <Holder path="text.cta" label="Claim button" from={D} maxLength={32} />
      <Holder path="text.walletCta" label="Claimed button" from={D} maxLength={32} />
      <Holder path="text.code" label="Shared promo code" from={D} maxLength={28} placeholder="Optional" />
      <Holder path="text.url" label="Redemption or affiliate link" from={D} maxLength={1024} placeholder="https://…" type="url" />
      <p className={HINT}>Your mobile app handles redemption. Only use a public promo code here. Keep unique codes and access tokens on the server.</p>
      <hr className={RULE} />
      <Full ed={ed} action="pane:Text" label="Edit banner & description" icon="type" />
      <hr className={cn(RULE, AFTER)} />
      <h3 className={h3}>Fan Hub challenge</h3>
      <p className={HINT}>Save this offer and create an editable challenge with its sponsor, colors and current banner frame. Review the reward and end date in Setup.</p>
      <Full ed={ed} action="offerChallenge" label="Save & create challenge" icon="trophy" className={AFTER} />
    </>
  );
}

const SAMPLES = "grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[8px] gs-max-760:grid-cols-[repeat(4,minmax(44px,83px))]";
const SAMPLE = "aspect-square rounded-[6px] [background-size:201%_201%] [&:hover]:[outline:2px_solid_#2553ed] [&:hover]:outline-offset-[2px]";
const CHOSEN = "[outline:2px_solid_#2553ed] outline-offset-[2px]";
const SEGMENT = "min-h-[32px] flex-1 rounded-[7px] bg-[#eff2f8] p-[4px] text-[.88rem] font-[550]";
const SEGMENT_ON = "bg-white text-[#2449ce] [box-shadow:0_1px_4px_#262e451c]";

// Media: the upload box, photo or mark, framing (zoom, position, tint), and the sample photos.
function Media({ ed, D, h3 }: PaneProps) {
  const m = D.media, isPhoto = m.mode === "photo", video = !!m.src && m.type === "video", ad = isBrand(D);
  return (
    <>
      <StudioButton onClick={() => ed.run("uploadMedia")} className="w-full flex-col gap-[6px] border-[1.5px] border-dashed border-[#90a9f3] bg-[#f6f8ff] px-[10px] py-[19px] text-[.912rem] font-normal text-[#2553ed] [&:hover]:bg-[#ecf0ff]">
        <Icon name="upload" size={25} />
        <strong>{m.src ? "Replace file" : "Upload photo or video"}</strong>
        <span className="text-[.822rem] text-[#626b7a]">Choose a file or drop it here</span>
      </StudioButton>
      <div className="mx-0 mt-[12px] mb-[18px] flex items-center gap-[4px] rounded-[9px] bg-[#eff2f8] p-[4px]">
        <StudioButton onClick={() => ed.run("mode:photo")} className={cn(SEGMENT, isPhoto && SEGMENT_ON)}>
          Media
        </StudioButton>
        <StudioButton onClick={() => ed.run("mode:graphic")} className={cn(SEGMENT, !isPhoto && SEGMENT_ON)}>
          {Catalog.schedule(D.k) ? "No photo" : ad ? "Brand mark" : "School mark"}
        </StudioButton>
      </div>
      {isPhoto && (
        <>
          {video ? (
            <>
              <div className="flex items-center gap-[10px]">
                <StudioButton kind="btn" small onClick={() => ed.run("pause")}>
                  <Icon name={ed.clipPaused ? "play" : "pause"} size={18} />
                  {ed.clipPaused ? "Play video" : "Pause video"}
                </StudioButton>
                <StudioButton kind="btn" small onClick={() => ed.run("clearMedia")}>
                  <Icon name="trash" size={18} />
                  Remove
                </StudioButton>
              </div>
              <p className={HINT}>Video exports are silent and run for up to 15 seconds.</p>
            </>
          ) : (
            m.src && (
              <StudioButton kind="plain" onClick={() => ed.run("clearMedia")}>
                Remove uploaded photo
              </StudioButton>
            )
          )}
          <div className={cn("flex items-center justify-between gap-[10px]", AFTER)}>
            <h3 className={h3}>Framing</h3>
            <StudioButton kind="link" onClick={() => ed.run("resetCrop")}>
              Reset
            </StudioButton>
          </div>
          <p className={HINT}>Drag the image on the graphic to reframe it.</p>
          <Range path="media.zoom" label="Zoom" min={100} max={340} from={D} />
          <Range path="media.x" label="Horizontal" min={0} max={100} from={D} />
          <Range path="media.y" label="Vertical" min={0} max={100} from={D} />
          <Range path="media.tint" label={ad ? "Brand color tint" : "School color tint"} min={0} max={80} from={D} />
          <Toggle path="media.mono" label="Black and white" from={D} />
        </>
      )}
      {ad ? (
        <>
          {isPO(D) && (
            <>
              <Holder path="text.alt" label="Image description" from={D} maxLength={150} placeholder="Describe this banner for screen readers" />
              <StudioButton
                onClick={() => ed.run("sample:48")}
                className="flex w-full gap-[10px] text-[14px] whitespace-normal text-[#354053] ![justify-content:flex-start] before:aspect-[16/9] before:w-[86px] before:rounded-[5px] before:bg-[#072653] before:[background-image:var(--gs-drive)] before:bg-cover before:bg-center before:content-[''] before:box-content"
                style={{ ["--gs-drive" as string]: `url(${asset("images/drive.png")})` }}
              >
                <span>Soccer family &amp; SUV</span>
              </StudioButton>
            </>
          )}
          <hr className={RULE} />
          <h3 className={h3}>Business photos</h3>
          <p className={HINT}>Select a sample or upload a photo of your own.</p>
          <div className={SAMPLES}>
            {Brands.profiles.map(({ i, specialty }) => (
              <StudioButton
                key={i}
                aria-label={`Use ${specialty} photo`}
                title={specialty}
                onClick={() => ed.run("sample:" + i)}
                className={cn(SAMPLE, !m.src && isPhoto && m.photo === i && CHOSEN)}
                style={{ backgroundSize: "400% 300%", backgroundImage: `url(${asset(`images/brand${Math.floor(i / 12)}.png`)})`, backgroundPosition: `${((i % 4) * 100) / 3}% ${Math.floor((i % 12) / 4) * 50}%` }}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <hr className={RULE} />
          <h3 className={h3}>Sample athletes</h3>
          <p className={HINT}>Choose a photo to replace the current media.</p>
          <div className={SAMPLES}>
            {photoList.map((r, i) => (
              <StudioButton
                key={i}
                aria-label={`Use ${r[8]} ${r[3]} sample`}
                title={String(r[3])}
                onClick={() => ed.run("sample:" + i)}
                className={cn(SAMPLE, !m.src && isPhoto && m.photo === i && CHOSEN)}
                style={{ backgroundImage: `url(${asset(`images/${i < 4 ? "varsity" : "court"}.png`)})`, backgroundPosition: `${i % 2 ? "right" : "left"} ${i % 4 > 1 ? "bottom" : "top"}` }}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}

// Events: a schedule's rows, a page of them at a time, with Add, Import, Move up and Remove.
function Events({ ed, D }: PaneProps) {
  const a = Catalog.capacity(D.k), start = D.page * a, fields = ed.rowTitles();
  const f = (j: number, x: number) => <Holder path={`rows.${j}.${x}`} label={fields[x]} from={D} maxLength={[18, 52, 24][x]} className="mb-[10px] text-[.845rem]" inputClassName="px-[9px] py-[7px]" />;
  return (
    <>
      <div className="flex items-center justify-between gap-[10px]">
        <StudioButton kind="btn" tone="subtle" small onClick={() => ed.run("addRow")}>
          <Icon name="plus" size={18} />
          Add event
        </StudioButton>
        <StudioButton kind="btn" small onClick={() => ed.run("csv")}>
          <Icon name="upload" size={18} />
          Import list
        </StudioButton>
      </div>
      <p className={HINT}>{`${D.rows.length} events · ${a} per graphic. Extra events create additional pages.`}</p>
      {ed.pages() > 1 && <PageControls ed={ed} />}
      <div className="mx-0 mt-[12px] mb-0">
        {D.rows.slice(start, start + a).map((_, i) => {
          const j = start + i;
          return (
            <div key={j} className="border-t border-solid border-[#dee2e9] px-0 pt-[10px] pb-[3px]">
              <div className="mb-[6px] flex items-center gap-[10px] text-[.92rem]">
                <strong>{"Event " + (j + 1)}</strong>
                <span className="flex-1" />
                {j > 0 && (
                  <StudioButton kind="link" onClick={() => ed.run("up:" + j)}>
                    Move up
                  </StudioButton>
                )}
                <StudioButton kind="iconbtn" title="Remove event" aria-label="Remove event" onClick={() => ed.run("delrow:" + j)} className="size-[29px]">
                  <Icon name="trash" />
                </StudioButton>
              </div>
              {f(j, 1)}
              <div className={DUO}>
                {f(j, 0)}
                {f(j, 2)}
              </div>
            </div>
          );
        })}
      </div>
      {D.rows.length > 0 && <Full ed={ed} action="addRow" label="Add event" icon="plus" />}
    </>
  );
}

// Branding: a saved kit to apply, this design's own logo, names and colours, and "Save as kit".
function Branding({ ed, D, h3, profiles }: PaneProps) {
  const ad = isBrand(D), name = ad ? "brand" : "school", list = profiles.filter((q) => isBrand(q) === ad), offer = isPO(D);
  return (
    <>
      {list.length > 0 && <PickField label={"Saved " + name} id="useKit" values={{ current: "Choose a kit", ...Object.fromEntries(list.map((x) => [x.id, x.brand.school])) }} value="current" ariaLabel={"Saved " + name + " kit"} icon="shield" />}
      <BrandControls from={D} onAction={ed.run} offer={offer} />
      <h3 className={cn(h3, AFTER)}>{(ad ? "Brand" : "School") + " colors"}</h3>
      <ColorFields from={D} />
      <hr className={RULE} />
      <p className={HINT}>{`Changes stay in this design. Save a ${name} kit to reuse the logo, colors and partner across the library.`}</p>
      <Full ed={ed} action="fromDesign" label={"Save as " + name + " kit"} icon="save" className={AFTER} />
    </>
  );
}

function Colors({ ed, D, h3 }: PaneProps) {
  return (
    <>
      <ColorFields from={D} />
      <p className={HINT}>Choose a swatch or type its hex value. Text contrast adapts to your colors.</p>
      <hr className={RULE} />
      <h3 className={h3}>Color combinations</h3>
      <PaletteGrid onPick={(i) => ed.run("palette:" + i)} />
      <hr className={RULE} />
      <Full ed={ed} action="defaultColors" label="Restore pack colors" icon="undo" />
    </>
  );
}

function Sponsor({ ed, D, profiles }: PaneProps) {
  const ad = isBrand(D), offer = isPO(D);
  return (
    <>
      <p className={HINT}>{ad ? "Credit your team, school or community partner." : "Give your sponsor a dedicated space below the artwork."}</p>
      <SponsorControls from={D} onAction={ed.run} others={profiles.filter((e) => isBrand(e) !== ad)} hideTag={offer} firstClassName={AFTER} hintClassName={HINT} offer={offer} />
    </>
  );
}

interface PanelProps {
  ed: BrandEditorController;
  // The editor's count of sidebar() calls: the form is made anew for each one.
  serial: number;
  profiles: KitRecord[];
}

function Panel({ ed, profiles }: PanelProps) {
  const D = ed.D;
  if (!D) return null;
  const pane = ed.currentPane, ad = isBrand(D), offer = isPO(D);
  const title = (ad && ({ Branding: "Brand identity", Colors: "Brand colors", Sponsor: "Partner", Offer: offer ? "Offer details" : "Offer & QR code" } as Partial<Record<BrandPane, string>>)[pane]) || HEADINGS[pane];
  const props: PaneProps = { ed, D, h3: cn(H3, offer && "mb-[14px]"), profiles };
  return (
    <>
      <h2 className="mb-[22px] text-[1.26rem] leading-[1.26] font-bold tracking-[-.035em] gs-max-760:mb-[12px] gs-max-760:text-[1.08rem]">{title}</h2>
      {pane === "Text" && (offer ? <OfferText {...props} /> : ad ? <BrandText {...props} /> : <SportsText {...props} />)}
      {pane === "Colors" && <Colors {...props} />}
      {pane === "Branding" && <Branding {...props} />}
      {pane === "Offer" && (offer ? <MobileOffer {...props} /> : <BrandOffer {...props} />)}
      {pane === "Sponsor" && <Sponsor {...props} />}
      {pane === "Media" && <Media {...props} />}
      {pane === "Events" && <Events {...props} />}
    </>
  );
}

export default memo(Panel, (a, b) => a.serial === b.serial && a.profiles === b.profiles && a.ed === b.ed);
