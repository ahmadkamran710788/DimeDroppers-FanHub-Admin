import type { ReactNode } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import Pick from "@/components/super-admin/graphics-studio/pick";
import { cn } from "@/utils/cn";
import { Catalog } from "@/utils/graphics-studio/catalog";
import type { IconName } from "@/utils/graphics-studio/icons";
import type { KitRecord } from "@/utils/graphics-studio/store";

// The form controls of the Brands, Sports and Partner Offers editor and of the Brand kit dialog, in the
// original's look (its .field, .toggle, .range, .colors, .palettegrid and .logoctl). They are uncontrolled, as
// there: each carries the design's path in `data-path` ("text.title", "media.zoom"), and the editor listens
// for typing, writes the value into the design and repaints. A control shows what it was given when it was
// made; the editor makes the panel anew when the design changes under it.

// What a control reads from: the design being edited, or the kit in the Brand kit dialog.
export type Source = object;
export const get = (o: Source, path: string): unknown => path.split(".").reduce<unknown>((b, k) => (b as Record<string, unknown> | undefined)?.[k], o);

// ".field" and the original's text input inside it (1rem on phones, so the page doesn't zoom).
export const FIELD = "mx-0 mt-0 mb-[15px] flex min-w-0 flex-col gap-[6px] text-[.875rem] font-[550] text-[#3b4456]";
export const INPUT =
  "w-full max-w-full min-w-0 rounded-[8px] border border-solid border-[#d6dbe3] bg-white px-[11px] py-[10px] text-[.9rem] leading-[1.4] font-normal text-[#141923] [transition:border_.14s] placeholder:text-[#737c8b] focus-visible:[outline:3px_solid_#aabfff] focus-visible:outline-offset-[2px] gs-max-760:text-[1rem]";
// ".hint" as the panel shows it, and as a dialog does.
export const HINT = "mx-0 mt-[8px] mb-[14px] text-[.85rem] leading-[1.5] text-[#626b7a]";
export const HINT_PLAIN = "text-[.875rem] leading-[1.5] text-[#626b7a]";
export const RULE = "my-[21px] border-0 border-t border-solid border-[#dee2e9] text-[gray]";
export const H3 = "text-[1rem] font-bold tracking-[-.02em]";
export const DUO = "grid grid-cols-[1fr_1fr] gap-[11px]";
// ".duo.brandrow": a wide field and a narrow one.
export const DUO_BRAND = "grid grid-cols-[1fr_32%] gap-[11px]";

interface HolderProps {
  path: string;
  label: string;
  from: Source;
  maxLength?: number;
  placeholder?: string;
  type?: string;
  className?: string;
  inputClassName?: string;
}

// A labelled text field for one path of the design (the original's `holder`).
export function Holder({ path, label, from, maxLength, placeholder, type, className, inputClassName }: HolderProps) {
  return (
    <label className={cn(FIELD, className)}>
      {label}
      <input autoComplete="off" data-path={path} defaultValue={String(get(from, path) ?? "")} maxLength={maxLength} placeholder={placeholder} type={type} className={cn(INPUT, inputClassName)} />
    </label>
  );
}

// A labelled text area.
export function Area({ path, label, from, rows = 3, maxLength, className, children }: { path: string; label: string; from: Source; rows?: number; maxLength?: number; className?: string; children?: ReactNode }) {
  return (
    <label className={cn(FIELD, className)}>
      {label}
      <textarea rows={rows} data-path={path} maxLength={maxLength} defaultValue={String(get(from, path) ?? "")} className={cn(INPUT, "resize-y")} />
      {children}
    </label>
  );
}

// A switch (the original's `toggle`): a hidden checkbox and a drawn track.
export function Toggle({ path, label, from }: { path: string; label: string; from: Source }) {
  return (
    <label className="relative mx-0 mt-[17px] mb-[12px] flex cursor-pointer items-center gap-[10px] text-[.91rem]">
      <input data-path={path} type="checkbox" defaultChecked={!!get(from, path)} className="peer absolute cursor-pointer opacity-0 [margin:3px_3px_3px_4px]" />
      <span className="inline-block h-[21px] w-[36px] rounded-[20px] bg-[#b3bbc8] p-[3px] peer-checked:bg-[#2553ed] peer-focus-visible:[outline:2px_solid_#849cf5] peer-focus-visible:outline-offset-[2px] before:block before:size-[15px] before:rounded-[50%] before:bg-white before:content-[''] before:[transition:.15s] before:box-content peer-checked:before:[transform:translateX(15px)]" />
      {label}
    </label>
  );
}

// A slider with its value beside the label ("Zoom 100%").
export function Range({ path, label, min, max, from, suffix = "%" }: { path: string; label: string; min: number; max: number; from: Source; suffix?: string }) {
  const value = String(get(from, path));
  return (
    <label className="mx-0 my-[13px] grid grid-cols-[1fr_auto] gap-[3px] text-[.875rem]">
      <span>{label}</span>
      <output className="text-[.82rem] text-[#626b7a]">{value + suffix}</output>
      <input data-path={path} type="range" min={min} max={max} defaultValue={value} className="mx-0 my-[3px] w-full cursor-pointer accent-[#2553ed] [grid-column:1/-1]" />
    </label>
  );
}

// The three colours of a school or a business: a colour well and a hex field each.
export function ColorFields({ from }: { from: { brand: { primary: string; secondary: string; accent: string } } }) {
  return (
    <div className="mx-0 my-[13px] flex flex-col gap-[10px]">
      {(["Primary", "Secondary", "Accent"] as const).map((n) => {
        const name = n.toLowerCase() as "primary" | "secondary" | "accent", hex = from.brand[name];
        return (
          <div key={n} className="flex items-center gap-[11px]">
            <label className="relative size-[37px] overflow-hidden rounded-[9px] [box-shadow:inset_0_0_0_1px_#0001] focus-within:[outline:2px_solid_#9fb2ff]" style={{ background: hex }}>
              <input type="color" defaultValue={hex} aria-label={n + " color"} data-path={"brand." + name} className="absolute inset-0 size-full cursor-pointer opacity-0" />
            </label>
            <label className="flex flex-1 items-center justify-between gap-[5px] text-[.875rem]">
              {n}
              <input
                aria-label={n + " hex"}
                defaultValue={hex.toUpperCase()}
                data-hex={name}
                maxLength={7}
                spellCheck={false}
                className="w-full max-w-[104px] min-w-0 rounded-[8px] border border-solid border-[#d6dbe3] bg-white px-[9px] py-[8px] text-[.875rem] leading-[1.4] tracking-[.06em] uppercase tabular-nums [transition:border_.14s] placeholder:text-[#737c8b] focus-visible:[outline:3px_solid_#aabfff] focus-visible:outline-offset-[2px]"
              />
            </label>
          </div>
        );
      })}
    </div>
  );
}

// The eight sample teams' colour combinations.
export function PaletteGrid({ onPick }: { onPick: (index: number) => void }) {
  return (
    <div className="mx-0 my-[14px] grid grid-cols-[repeat(4,1fr)] gap-[9px]">
      {Catalog.teams.map((t, i) => (
        <StudioButton key={i} title={`${t[4]} · ${t[5]} · ${t[6]}`} aria-label={`Apply ${t[0]} colors`} onClick={() => onPick(i)} className="flex h-[31px] gap-0 overflow-hidden rounded-[6px] [outline:1px_solid_#101b3012] outline-offset-[-1px] [&:hover]:[outline:2px_solid_#2553ed] [&:hover]:outline-offset-[2px]">
          {[t[4], t[5], t[6]].map((color, j) => (
            <i key={j} className="h-full flex-1" style={{ background: color as string }} />
          ))}
        </StudioButton>
      ))}
    </div>
  );
}

// A logo's box: its picture (or a placeholder), Upload or Replace, and Remove.
export function LogoControl({ path, title, from, onAction, first, offer }: { path: string; title: string; from: Source; onAction: (name: string) => void; first?: boolean; offer?: boolean }) {
  const src = get(from, path) as string;
  return (
    <div className={cn("mx-0 mt-[16px] mb-[18px] flex items-center gap-[14px] rounded-[11px] border border-solid border-[#dee2e9] bg-[#fafbfc] p-[13px]", first && "mt-0")}>
      <div className="grid size-[56px] place-items-center rounded-[8px] border border-solid border-[#dee2e9] bg-white text-[#8993a1]">
        {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded logo (a data URL) */}
        {src ? <img alt="" src={src} className="max-h-[50px] max-w-[50px] align-baseline" /> : <Icon name="image" size={24} />}
      </div>
      <div className="min-w-0 flex-1">
        {/* In a Partner Offer's panel every h3 has 14px under it (".offerEditor #panel h3"). */}
        <h3 className={cn("text-[.95rem] font-bold tracking-[-.02em]", offer && "mb-[14px]")}>{title}</h3>
        <StudioButton kind="link" data-logo={path} onClick={() => onAction("logo:" + path)} className="text-[.84rem]">
          {src ? "Replace image" : "Upload logo"}
        </StudioButton>
      </div>
      {src && (
        <StudioButton kind="iconbtn" title="Remove logo" aria-label="Remove logo" onClick={() => onAction("removeLogo:" + path)} className="text-[.84rem]">
          <Icon name="trash" />
        </StudioButton>
      )}
    </div>
  );
}

// ".field > .pick": a dropdown as wide as its field.
export const FIELD_PICK = "max-w-full min-h-[42px] overflow-hidden text-[#141923] ![justify-content:space-between] [&>span]:flex-1";

export function PickField({ label, id, values, value, ariaLabel, icon, className }: { label: string; id: string; values: Record<string, string>; value: string | number; ariaLabel: string; icon?: IconName; className?: string }) {
  return (
    <label className={cn(FIELD, className)}>
      {label}
      {/* The editor hears the change on the page (by the select's id), as in the original. */}
      <Pick id={id} values={values} value={value} ariaLabel={ariaLabel} icon={icon} className={FIELD_PICK} onChange={() => {}} uncontrolled />
    </label>
  );
}

interface ControlsProps {
  from: { kind?: string; brand: KitRecord["brand"]; sponsor: KitRecord["sponsor"] };
  onAction: (name: string) => void;
  // In the kit dialog a logo box that comes first in its group has no space above it.
  firstInColumn?: boolean;
  // In a Partner Offer's panel.
  offer?: boolean;
}

// Logo, name, tagline or team, and initials (the original's `brandControls`).
export function BrandControls({ from, onAction, firstInColumn, offer }: ControlsProps) {
  const ad = from.kind === "brand";
  return (
    <>
      <LogoControl path="brand.logo" title={ad ? "Business logo" : "School logo"} from={from} onAction={onAction} first={firstInColumn} offer={offer} />
      <Holder path="brand.school" label={ad ? "Business name" : "School name"} from={from} maxLength={72} placeholder={ad ? "Your business" : "School name"} />
      <div className={DUO_BRAND}>
        <Holder path="brand.team" label={ad ? "Category or tagline" : "Team name"} from={from} maxLength={45} placeholder={ad ? "Optional" : "Mascot"} />
        <Holder path="brand.mark" label="Initials" from={from} maxLength={3} placeholder={ad ? "AB" : "HS"} />
      </div>
    </>
  );
}

interface SponsorProps extends ControlsProps {
  // The saved kits of the other kind (schools for a brand, brands for a school), to link as the partner.
  others: KitRecord[];
  // A Partner Offer in the editor has no credit line.
  hideTag?: boolean;
  firstClassName?: string;
  // The closing hint is spaced differently in the editor's panel than in the kit dialog.
  hintClassName?: string;
}

// The partner (for a brand) or sponsor (for a school): a saved kit to link, the switch, logo and names.
export function SponsorControls({ from, onAction, others, hideTag, firstClassName, hintClassName = HINT_PLAIN, offer, firstInColumn }: SponsorProps) {
  const ad = from.kind === "brand";
  return (
    <>
      {others.length > 0 && <PickField label={ad ? "Saved school" : "Saved brand"} id="linkPartner" values={{ current: "Choose a kit", ...Object.fromEntries(others.map((x) => [x.id, x.brand.school])) }} value="current" ariaLabel="Choose a partner kit" icon="partners" className={firstClassName} />}
      <Toggle path="sponsor.enabled" label={ad ? "Show school or partner" : "Show sponsor footer"} from={from} />
      <div id="spfields" hidden={!from.sponsor.enabled}>
        <LogoControl path="sponsor.logo" title={ad ? "Partner logo" : "Sponsor logo"} from={from} onAction={onAction} offer={offer} first={firstInColumn} />
        {!hideTag && <Holder path="sponsor.tag" label="Credit line" from={from} maxLength={40} placeholder={ad ? "Proud partner of" : "Presented by"} />}
        <Holder path="sponsor.name" label={ad ? "School, team or partner" : "Sponsor name"} from={from} maxLength={60} placeholder="Partner name" />
        {/* One piece of text, as in the original: split in two, the browser spaces the letters differently. */}
        <p className={hintClassName}>{"Add a logo, a name or both. " + (ad ? "The partner appears at the top of the design." : "The footer appears when you add a sponsor.")}</p>
      </div>
    </>
  );
}
