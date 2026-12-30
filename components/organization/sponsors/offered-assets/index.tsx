import { BODY, HeadCell, RULE, SUB, TITLE } from "@/components/common/table-cells";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { cn } from "@/utils/cn";
import type { SponsorPhysicalAsset } from "@/utils/types/sponsor-packages";

// Figma 1510:15671 at its 1072px table: Physical asset 400 (the rest when wider), Type 264, Spots left 264, Price 144.
const COLUMNS = "grid grid-cols-[minmax(400px,1fr)_264px_264px_144px] @max-[1072px]:grid-cols-[minmax(0,400fr)_minmax(0,264fr)_minmax(0,264fr)_minmax(min-content,144fr)]";

// "Physical assets" on What Sponsors Can Buy (Figma 1510:15667): the physical assets sponsors can buy, each with its
// size, type, the sponsor spots left and its price (GET /org/sponsor-packages/packages `physicalAssets`).
export default function OfferedAssets({ assets }: { assets: SponsorPhysicalAsset[] }) {
  return (
    <section className="rounded-[8px] p-6 flex flex-col gap-6 isolate bg-surface-06 min-w-0 text-white">
      <div className="flex flex-col gap-2">
        <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase">Physical assets</h2>
        <p className="text-sm leading-5 opacity-70">Venue placements, activated on their own.</p>
      </div>
      {assets.length === 0 ? (
        <p className="py-8 text-center text-sm text-white/60">No physical assets for sale. Add them in Inventory.</p>
      ) : (
        <div className="overflow-x-auto" data-stack="wide">
          <div className={COLUMNS} data-table>
            <HeadCell className="pl-4">Physical asset</HeadCell>
            <HeadCell>Type</HeadCell>
            <HeadCell>Spots left</HeadCell>
            <HeadCell className="justify-end pr-4">Price</HeadCell>
            {assets.map((a) => (
              <div key={a.activationId} data-row className={cn("col-span-full grid grid-cols-subgrid items-center min-h-[72px] py-4 bg-[#ffffff0a]", RULE)}>
                <div data-main className="min-w-0 pl-4 pr-2 flex flex-col gap-1 break-words">
                  <p className={TITLE}>{a.name}</p>
                  {a.size && <p className={SUB}>{a.size}</p>}
                </div>
                <p data-label="Type" className={cn(BODY, "min-w-0 px-2 break-words")}>{a.assetCategory?.label ?? "—"}</p>
                <p data-label="Spots left" className={cn(BODY, "min-w-0 px-2")}>{`${a.spotsLeft} of ${a.maxSponsors}`}</p>
                <p data-label="Price" className={cn(BODY, "min-w-0 pl-2 pr-4 text-right")}>{formatCents(a.totalCents, a.currency)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
