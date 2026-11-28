import { cn } from "@/utils/cn";
import { BRANDS, type SoldAsset } from "@/components/organization/sponsors/physical-assets/data";

interface ArtworkTileProps {
  asset: SoldAsset;
  // A thumbnail this many px tall; without it, the large preview.
  height?: number;
  className?: string;
}

// A stand-in for the sponsor's artwork, in their brand colours and the printed piece's shape. The colours and shape
// come from the data, so they're set in `style`.
export default function ArtworkTile({ asset, height, className }: ArtworkTileProps) {
  const brand = BRANDS[asset.sponsor];

  if (height === undefined) {
    return (
      <div
        role="img"
        aria-label={`Artwork preview from ${asset.sponsor} for ${asset.title}`}
        className={cn(
          "max-w-[520px] rounded-md flex flex-col items-center justify-center gap-1.5 p-3 text-center",
          asset.status === "changes" && "outline-2 outline-dashed outline-orange-500 outline-offset-[-10px]",
          className
        )}
        style={{ width: asset.ratio >= 1 ? "100%" : "50%", aspectRatio: asset.ratio, backgroundColor: brand.bg, color: brand.fg }}
      >
        <span className={cn("font-display font-bold tracking-wide leading-tight", asset.ratio >= 2 ? "text-[34px]" : "text-[26px]")}>
          {brand.wordmark}
        </span>
        {brand.tagline && <span className="text-[13px] opacity-90">{brand.tagline}</span>}
      </div>
    );
  }

  const width = Math.round(Math.min(height * asset.ratio, height * 2.2));
  return (
    <span
      aria-hidden
      className={cn(
        "flex-none rounded-lg flex items-center justify-center px-1.5 overflow-hidden text-center font-display font-bold text-[10px] leading-[1.1] tracking-wide",
        !asset.file && "bg-[#14171d] text-white/40 border border-dashed border-white/25",
        className
      )}
      style={{ width, height, ...(asset.file && { backgroundColor: brand.bg, color: brand.fg }) }}
    >
      {asset.file ? brand.wordmark : "NO FILE"}
    </span>
  );
}
