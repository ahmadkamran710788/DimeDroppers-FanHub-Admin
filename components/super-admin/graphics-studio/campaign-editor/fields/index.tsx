import type { ReactNode } from "react";
import StudioButton from "@/components/super-admin/graphics-studio/button";
import Icon from "@/components/super-admin/graphics-studio/icon";
import { cn } from "@/utils/cn";
import type { IconName } from "@/utils/graphics-studio/icons";

// The campaign editor's form controls, in the original's look (its .field, .plainselect, .colorbox and
// .uploadzone). They are uncontrolled, as there: each carries the design's key in `data-key`, and the editor
// listens for typing on the whole page, writes the value into the design and repaints. So a control shows
// what it was given when it was made; the editor makes the panel anew when the design changes under it.

type Source = object;
// Reads "stops.2.0" from the design.
export const pathGet = (o: Source, k: string): unknown => k.split(".").reduce<unknown>((a, b) => (a as Record<string, unknown> | undefined)?.[b], o);

// ".field :is(input,textarea,.plainselect):focus".
const FOCUS = "focus:![outline:2px_solid_#c6d6ff] focus:!border-[#416bf5] focus:outline-offset-0";
// The original's text input, and ".field input". In the editor's panel (not in a dialog) it is 16px on phones.
const INPUT = cn("w-full max-w-full min-w-0 rounded-[8px] border border-solid border-[#d6dbe3] bg-white px-[11px] py-[10px] text-[.9rem] leading-[1.4] font-normal text-[#182033] [transition:border_.14s] placeholder:text-[#737c8b] gs-max-790:in-data-gs-panel:text-[16px]", FOCUS);
export const FIELD = "flex min-w-0 flex-col gap-[7px]";
// ".field>span" and ".label".
export const LABEL = "flex items-center justify-between gap-[8px] text-[14px] leading-[1.32] font-semibold text-[#31394b]";
export const NOTE = "text-[13px] leading-[1.5] text-[#687386] gs-max-670:[overflow-wrap:anywhere]";
export const DOUBLE = "grid grid-cols-[1fr_1fr] gap-[14px]";
// ".panel h3" and ".panel hr".
export const HEADING = "text-[17px] font-bold tracking-[-.04em] [&:not(:first-child)]:mt-[5px]";
export const RULE = "mt-[7px] mb-[4px] border-0 border-t border-solid border-[#e0e3ea] text-[gray]";

interface FieldProps {
  k: string;
  label: string;
  max?: number;
  area?: boolean;
  from: Source;
  className?: string;
}

// A text field (or a three-line text area) for one key of the design.
export function TextField({ k, label, max = 70, area, from, className }: FieldProps) {
  const value = String(pathGet(from, k) ?? "");
  return (
    <label className={cn(FIELD, className)}>
      <span className={cn(LABEL, "empty:hidden")}>{label}</span>
      {area ? <textarea rows={3} data-key={k} maxLength={max} defaultValue={value} className={cn(INPUT, "min-h-[82px] resize-y")} /> : <input type="text" data-key={k} maxLength={max} defaultValue={value} className={INPUT} />}
    </label>
  );
}

// A dropdown as the original draws it in the editor: the browser's own <select> with a drawn arrow.
export function SelectField({ k, label, options, from }: { k: string; label: string; options: Record<string, string>; from: Source }) {
  return (
    <label className={FIELD}>
      <span className={cn(LABEL, "empty:hidden")}>{label}</span>
      <select data-key={k} defaultValue={String(pathGet(from, k))} className={cn(INPUT, "cursor-pointer appearance-none bg-[image:var(--gs-select-arrow)] bg-[position:right_10px_center] bg-no-repeat pr-[32px]")}>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value} className="px-[2px] pt-0 pb-px">
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

// "Copy a saved Partner Offer label": fills a reference field with a saved offer's benefit and sponsor. It is
// the browser's plain dropdown, as the original leaves it; shown only when there are saved offers.
export function SavedOfferPicker({ reference, offers }: { reference: string; offers: string[] }) {
  if (!offers.length) return null;
  return (
    <label className={FIELD}>
      <span className={LABEL}>Copy a saved Partner Offer label</span>
      <select data-reference={reference} defaultValue="" className="cursor-pointer appearance-auto rounded-none border border-solid border-[rgb(118,118,118)] bg-transparent px-[4px] py-[7px] font-[550] text-[#626b7a] focus-visible:[outline:3px_solid_#aabfff] focus-visible:outline-offset-[2px]">
        <option value="" className="px-[2px] pt-0 pb-px">
          Choose an offer…
        </option>
        {offers.map((t) => (
          <option key={t} className="px-[2px] pt-0 pb-px">
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}

export function NumberField({ k, label, min = 0, max = 100000, from }: { k: string; label: string; min?: number; max?: number; from: Source }) {
  return (
    <label className={FIELD}>
      <span className={cn(LABEL, "empty:hidden")}>{label}</span>
      <input type="number" min={min} max={max} defaultValue={String(pathGet(from, k))} data-key={k} className={INPUT} />
    </label>
  );
}

// A slider with its value beside the label ("Text size 100%").
export function RangeField({ k, label, min, max, unit = "%", from }: { k: string; label: string; min: number; max: number; unit?: string; from: Source }) {
  const value = String(pathGet(from, k));
  return (
    <label className={FIELD}>
      <span className={cn(LABEL, "empty:hidden")}>
        {label}
        <output className="text-[13px] font-normal text-[#626b7a]">{value + unit}</output>
      </span>
      <input type="range" min={min} max={max} defaultValue={value} data-unit={unit} data-key={k} className={cn("mx-0 my-[4px] w-full cursor-pointer font-normal text-[#182033] accent-[#2559ee] gs-max-790:h-[22px]", FOCUS)} />
    </label>
  );
}

// A colour: the browser's colour well over the left of a hex field.
export function ColorField({ k, label, from }: { k: string; label: string; from: Source }) {
  const value = String(pathGet(from, k));
  return (
    <div className={FIELD}>
      <span className={cn(LABEL, "empty:hidden")}>{label}</span>
      <div className="relative flex items-center">
        <input
          aria-label={label}
          type="color"
          defaultValue={value}
          data-key={k}
          className={cn("absolute left-[6px] size-[31px] cursor-pointer overflow-hidden rounded-[6px] border-none bg-transparent p-0 font-normal text-[#182033] [box-shadow:0_0_0_1px_#0001] [&::-webkit-color-swatch]:rounded-[6px] [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch-wrapper]:p-0", FOCUS)}
        />
        <input type="text" aria-label={label + " hex"} defaultValue={value} maxLength={7} data-hex={k} spellCheck={false} className={cn(INPUT, "!pl-[46px] !text-[13px] uppercase tabular-nums")} />
      </div>
    </div>
  );
}

// The four colours of a campaign or a brand kit.
export function AllColors({ from }: { from: Source }) {
  return (
    <div className={DOUBLE}>
      <ColorField k="accent" label="Accent" from={from} />
      <ColorField k="ink" label="Headline" from={from} />
      <ColorField k="base" label="Overlay" from={from} />
      <ColorField k="button" label="Action button" from={from} />
    </div>
  );
}

// ".uploadzone": the dashed box that opens the file chooser and takes a dropped file.
export const UPLOAD_ZONE =
  "min-h-[94px] flex-col gap-[7px] rounded-[12px] border border-dashed border-[#a8b9eb] bg-[#f7f9ff] px-[12px] py-[20px] text-center whitespace-normal text-[#204ed3] [overflow-wrap:anywhere] [&.drag]:bg-[#e9eeff] [&:hover]:bg-[#e9eeff]";

export function UploadButton({ kind, title, sub, onClick }: { kind: string; title: string; sub: string; onClick: () => void }) {
  return (
    <StudioButton onClick={onClick} data-drop={kind} className={UPLOAD_ZONE}>
      <Icon name="upload" size={24} />
      {title}
      <small className="text-[12px] leading-[1.3] font-normal text-[#64728b]">{sub}</small>
    </StudioButton>
  );
}

// ".btn" with an icon, as the editor writes most of its buttons.
export function IconButton({ icon, children, onClick, tone, small, className }: { icon?: IconName; children: ReactNode; onClick: () => void; tone?: "primary" | "danger"; small?: boolean; className?: string }) {
  return (
    <StudioButton kind="btn" tone={tone} small={small} onClick={onClick} className={className}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </StudioButton>
  );
}
