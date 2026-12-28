"use client";

import Input from "@/components/common/input";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { previewParts, unsoldGames } from "@/components/sponsor/package-splits/data";
import { parseMoney, plural, typedMoney } from "@/utils/helper";
import type { PackageSplitSetting } from "@/utils/types/sponsor-packages";

interface MaxPriceFieldProps {
  setting: PackageSplitSetting;
  currency: string;
  // The max typed in dollars; empty for no max.
  value: string;
  onChange: (text: string) => void;
  error?: string;
  disabled?: boolean;
}

// A package's "Max price per sponsor" in its edit form (Figma 1510:16045): the white field, then the parts the typed
// max cuts the unsold games into, worked out as the backend does (sold parts keep their games), e.g. "One part:
// 21 games, $525.00". Saved with the form's Save Package.
export default function MaxPriceField({ setting, currency, value, onChange, error, disabled }: MaxPriceFieldProps) {
  const unsold = unsoldGames(setting.splits);
  const amount = parseMoney(value);
  const maxCents = value.trim() && Number.isFinite(amount) ? Math.round(amount * 100) : null;
  const sizes = previewParts(unsold, setting.perGameCents, maxCents);
  const price = (games: number) => formatCents(games * setting.perGameCents, currency);

  function partsText() {
    if (setting.perGameCents <= 0) return "Switch on placements in this package to price it.";
    if (unsold === 0) return "No unsold games. A max applies to games added later.";
    const sold = setting.takenSplitCount > 0 ? ` · ${plural(setting.takenSplitCount, "sold part")} kept as sold` : "";
    if (sizes.length <= 1) return `One part: ${plural(unsold, "game")}, ${price(unsold)}${sold}`;
    // [8, 7] → "8 games ($480) and 7 games ($420)"; [1 × 15] → "15 × 1 game ($60)".
    const groups = [...new Set(sizes)].map((size) => ({ size, count: sizes.filter((s) => s === size).length }));
    const text = groups
      .map((g) => `${g.count > 1 ? `${g.count} × ` : ""}${plural(g.size, "game")} (${price(g.size)})`)
      .join(" and ");
    return `${sizes.length} parts: ${text}${sold}`;
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        label="Max price per sponsor"
        labelClassName="text-white leading-6"
        name={`max-price-${setting.tier}`}
        inputMode="decimal"
        placeholder="No max"
        value={value}
        onChange={(e) => {
          const typed = typedMoney(e.target.value);
          if (typed !== null) onChange(typed);
        }}
        error={error}
        disabled={disabled}
        // Figma's placeholder is navy at 50%.
        inputClassName="placeholder:text-[#0b1c2d80]"
      />
      <p className="text-sm leading-5 text-white/70">{partsText()}</p>
    </div>
  );
}
