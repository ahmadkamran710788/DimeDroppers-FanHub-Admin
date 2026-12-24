import { cn } from "@/utils/cn";
import type { Sponsor } from "@/components/organization/sponsors/physical-assets/data";

interface ArtworkTileProps {
  sponsor: Sponsor;
  // "thumb": the table's 72×40 thumbnail (Figma "Thumb · Bayou"). "preview": the detail page's 240px preview
  // (Figma "Artwork · Bayou Subs").
  size: "thumb" | "preview";
  className?: string;
}

// A stand-in for the sponsor's uploaded artwork, in their brand colour, until real files come from the API. The
// colour comes from the data, so it's set in `style`.
export default function ArtworkTile({ sponsor, size, className }: ArtworkTileProps) {
  const thumb = size === "thumb";
  return (
    <span
      role="img"
      aria-label={`Artwork from ${sponsor.name}`}
      className={cn(
        "flex items-center justify-center overflow-hidden border border-[#ffffff1f] text-white text-center",
        thumb
          ? "shrink-0 w-[72px] h-10 rounded-[4px] text-xs font-medium leading-4 whitespace-nowrap"
          : "w-full h-[240px] rounded-[8px] px-6 font-display font-extrabold text-[56px] leading-[68px] uppercase break-words",
        className
      )}
      style={{ backgroundColor: sponsor.color }}
    >
      {thumb ? sponsor.short : sponsor.name}
    </span>
  );
}
