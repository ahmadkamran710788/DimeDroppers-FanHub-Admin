import { Triangle } from "lucide-react";
import { cn } from "@/utils/cn";
import { PHONE_CARD_PADDING, PHONE_CARD_ROWS, phoneValueStyle } from "@/components/common/stat-grid";

export interface Stat {
  label: string;
  value: string;
  // A unit after the value in the smaller 28/36 display type: a word gets a space (Engagement's "3 ACTIVE", Figma
  // 13.1), a symbol doesn't (Quests' "44%", 13.6).
  unit?: string;
  // Tint of the old design's value bar. The redesign's "Stat tile" draws no tint; kept optional so the
  // dashboards' stat lists still type-check until their data drops it.
  tint?: string;
  // Change vs the previous period in percent; omitted when the caption is static.
  change?: number;
  // Arrow with no percentage; the whole caption takes the arrow colour (e.g. "▲ Curated by Dime Droppers").
  trend?: "up" | "down";
  caption: string;
}

interface StatCardProps extends Stat {
  // Keeps the label two lines tall, so a row of cards lines up even when some labels fit on one.
  twoLineTitle?: boolean;
  // The Command Center's tile: the label 24px, the value 56px and a 14px caption 19px tall (165px in all), and
  // a zero value at 25%. Off by default, so every other page's tile stays as it is.
  relaxed?: boolean;
  // Figma's current "Stat tile" (Dec 2026 update, 165px): the label 24px, the value 56px and the caption 19px
  // tall. Off by default, so pages built to the earlier 152px tile stay as they are.
  tall?: boolean;
  // From Figma's 1440px frame up, the label and caption stay on one line as Figma draws them (they may run into
  // the padding, e.g. "Available predictions"); narrower screens still wrap them. Off by default.
  singleLineWide?: boolean;
  // Colours the caption (e.g. text-success for a gain) without the trend arrow.
  captionClassName?: string;
  // Draws a zero value at full strength, as Sponsors' empty tiles do (Figma 16.1b). Off by default, so other pages
  // keep their faded zero.
  plainZero?: boolean;
}

// Figma "Stat tile": label, big value, caption on a faint bordered card. A zero value is faded
// (Figma's "Events 0"), so an empty count reads as "nothing yet" rather than a figure.
export default function StatCard({
  label,
  value,
  unit,
  change,
  trend,
  caption,
  twoLineTitle = false,
  relaxed = false,
  tall = false,
  singleLineWide = false,
  captionClassName,
  plainZero = false,
}: StatCardProps) {
  // The tall tile has the relaxed label and caption lines.
  const roomy = relaxed || tall;
  const up = change !== undefined ? change >= 0 : trend === "up";
  const showArrow = change !== undefined || trend !== undefined;
  return (
    // No backdrop blur: behind the card is only the already-blurred page background (`isolate` keeps its stacking context).
    // On phones the card is compact, and its label, value and caption line up with the card beside it.
    <div
      className={cn(
        "h-full min-w-0 rounded-[16px] p-6 flex flex-col gap-2 isolate bg-white/[0.04] border border-white/[0.08]",
        "max-sm:rounded-[12px]",
        PHONE_CARD_ROWS,
        PHONE_CARD_PADDING
      )}
    >
      <h3
        className={cn(
          "min-w-0 text-base max-sm:text-sm font-medium text-white wrap-break-word",
          roomy ? "leading-6" : "leading-[1.21]",
          "max-sm:leading-[18px]",
          twoLineTitle && "sm:min-h-[2lh]",
          singleLineWide && "min-[90rem]:whitespace-nowrap"
        )}
      >
        {label}
      </h3>
      <p
        className={cn(
          "font-display font-extrabold text-[48px] text-white whitespace-nowrap truncate",
          roomy ? "leading-[56px]" : "leading-[52px]",
          // Level with the number beside it, even when one of them is a size smaller.
          "max-sm:self-baseline max-sm:w-full",
          // The unit counts too: with it, "12,480 ACTIVE" is as long as a big amount.
          phoneValueStyle(unit ? `${value} ${unit}` : value),
          value === "0" && !plainZero && (relaxed ? "opacity-25" : "opacity-40")
        )}
      >
        {value}
        {/* On phones the unit shrinks with the number (28 beside 48; 16 beside the phones' 28). */}
        {unit && <span className="text-[28px] leading-9 max-sm:text-base max-sm:leading-none uppercase">{/^\w/.test(unit) ? ` ${unit}` : unit}</span>}
      </p>
      <div
        className={cn(
          "mt-auto max-sm:mt-0 min-w-0 flex items-center gap-1 text-[#9a9aa5]",
          relaxed ? "text-sm max-sm:text-xs" : "text-xs",
          roomy ? "leading-[19px]" : "leading-[1.21]",
          "max-sm:items-start max-sm:leading-4",
          singleLineWide && "min-[90rem]:whitespace-nowrap"
        )}
      >
        {showArrow && (
          <>
            <Triangle
              className={cn("size-2 shrink-0 max-sm:mt-1 fill-current", up ? "text-success" : "text-error rotate-180")}
              strokeWidth={0}
            />
            {change !== undefined && <span className={up ? "text-success" : "text-error"}>{`${change}%`}</span>}
          </>
        )}
        <span className={cn(trend && (up ? "text-success" : "text-error"), captionClassName)}>{caption}</span>
      </div>
    </div>
  );
}
