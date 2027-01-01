import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "@/utils/cn";

// The Graphics Studio's own button, in the developer's light design. The admin's common Button (dark, with its
// own sizes) can't be used here without changing how the studio looks, so the studio has this one; every value
// below is the original stylesheet's.

// What the original gives every <button>.
const BASE =
  "inline-flex appearance-auto items-center justify-center gap-[8px] whitespace-nowrap rounded-[9px] border-0 bg-transparent p-0 text-[.875rem] font-semibold tracking-normal [transition:color_.13s,background_.13s,border-color_.13s,box-shadow_.13s] disabled:cursor-default disabled:opacity-40 focus-visible:[outline:3px_solid_#aabfff] focus-visible:outline-offset-[2px]";
// Its hover colour. A kind with a hover colour of its own leaves this out.
// --gs-blue is the studio's blue (studio.css): one shade in the library, another in the campaign editor.
const HOVER_BLUE = "[&:hover:not(:disabled)]:text-[color:var(--gs-blue)]";

// ".btn": the white outlined button.
const BTN =
  "min-h-[40px] border border-solid border-[#d9dee7] bg-white px-[15px] text-[.875rem] leading-[1.2] font-[550] [box-shadow:0_1px_2px_#17253905] [&:hover:not(:disabled)]:border-[#a9bbe3] [&:hover:not(:disabled)]:bg-[#f6f9ff] [&:hover:not(:disabled)]:text-[#1744cf]";
const TONES = {
  // The blue button.
  primary: "border-[color:var(--gs-blue)] bg-[var(--gs-blue)] font-semibold text-white [box-shadow:0_2px_4px_#1a4edf19] [&:hover:not(:disabled)]:border-[#1741cf] [&:hover:not(:disabled)]:bg-[#1741cf] [&:hover:not(:disabled)]:text-white",
  subtle: "border-transparent bg-[#ecf1ff] text-[#234ace]",
  danger: "border-0 bg-[#c3273e] text-white",
};

const KINDS = {
  // A bare button: only the base.
  bare: HOVER_BLUE,
  btn: BTN,
  // ".iconbtn": a 36px square around one icon.
  iconbtn: cn(HOVER_BLUE, "size-[36px] flex-none rounded-[8px] text-[#5d6777] [&:hover:not(:disabled)]:bg-[#eaf0fa]"),
  // ".plain": grey text.
  plain: cn(HOVER_BLUE, "bg-transparent px-[4px] py-[7px] font-[550] text-[#626b7a]"),
  // ".link": blue text.
  link: cn(HOVER_BLUE, "text-[.875rem] font-semibold text-[color:var(--gs-blue)]"),
  // ".pill": a rounded category button; `active` fills it.
  pill: "min-h-[41px] rounded-[28px] border border-solid border-[#d9dee7] bg-white px-[clamp(12px,1.18vw,20px)] text-[.875rem] leading-[1.2] font-[550] [box-shadow:0_1px_2px_#17253905]",
};
const PILL_IDLE = cn(HOVER_BLUE, "[&:hover]:border-[#a9bbe3] [&:hover]:bg-[#f6f9ff]");
const PILL_ACTIVE = "border-[#181e2a] bg-[#181e2a] text-white";

interface StudioButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: keyof typeof KINDS;
  // For `btn`: blue, tinted or red.
  tone?: keyof typeof TONES;
  // For `btn`: the 35px size. (It repeats the line height: the class merger drops an earlier one whenever a
  // later class sets the font size.)
  small?: boolean;
  // For `btn`: as wide as its box.
  full?: boolean;
  // For `pill`: the chosen one.
  active?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export default function StudioButton({ kind = "bare", tone, small, full, active, className, type = "button", ref, ...props }: StudioButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(BASE, KINDS[kind], kind === "pill" && (active ? PILL_ACTIVE : PILL_IDLE), tone && TONES[tone], small && "min-h-[35px] px-[11px] text-[.859rem] leading-[1.2]", full && "w-full", className)}
      {...props}
    />
  );
}
