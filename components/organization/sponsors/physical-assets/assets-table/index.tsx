"use client";

import Button from "@/components/common/button";
import GenericTable, { type Column } from "@/components/common/generic-table";
import ArtworkTile from "@/components/organization/sponsors/physical-assets/artwork-tile";
import {
  BRANDS,
  INVENTORY,
  initials,
  shortDate,
  type SoldAsset,
} from "@/components/organization/sponsors/physical-assets/data";

interface Row {
  key: string;
  type: string;
  size: string;
  // The first row of its asset shows the asset's name; the rest keep it for screen readers only.
  first: boolean;
  // null: nobody has bought this asset yet.
  asset: SoldAsset | null;
}

interface AssetsTableProps {
  assets: SoldAsset[];
  onView: (id: string) => void;
}

// Every physical asset with the sponsors who bought it, one row each, and what each sponsor uploaded.
export default function AssetsTable({ assets, onView }: AssetsTableProps) {
  const rows = INVENTORY.flatMap((iv): Row[] => {
    const sold = assets.filter((a) => a.type === iv.name);
    if (sold.length === 0) return [{ key: iv.name, type: iv.name, size: iv.size, first: true, asset: null }];
    return sold.map((a, i) => ({ key: a.id, type: iv.name, size: iv.size, first: i === 0, asset: a }));
  });

  const columns: Column<Row>[] = [
    {
      header: "Physical Asset",
      cls: "w-[260px] shrink-0",
      cell: (r) => (
        <span className={r.first ? "flex flex-col gap-0.5 min-w-0" : "sr-only"}>
          <span className="text-[15px] font-semibold leading-5 break-words">{r.type}</span>
          <span className="text-xs font-normal text-white/60">{r.size}</span>
        </span>
      ),
    },
    {
      header: "Sponsor",
      cls: "w-[260px] shrink-0",
      cell: (r) => {
        if (!r.asset) return <span className="text-white/40">No sponsor yet</span>;
        const brand = BRANDS[r.asset.sponsor];
        return (
          <span className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden
              className="flex-none size-[34px] rounded-lg flex items-center justify-center font-display font-bold text-xs border border-white/10"
              style={{ backgroundColor: brand.bg, color: brand.fg }}
            >
              {initials(r.asset.sponsor)}
            </span>
            <span className="text-sm break-words">{r.asset.sponsor}</span>
          </span>
        );
      },
    },
    {
      header: "Sponsor’s Upload",
      cls: "flex-1 min-w-[340px]",
      cell: (r) => {
        const a = r.asset;
        if (!a) return <span className="text-white/40">—</span>;
        if (!a.file) return <span className="text-sm text-amber-300">Not uploaded yet</span>;
        return (
          <span className="flex items-center gap-3 w-full min-w-0">
            <ArtworkTile asset={a} height={36} />
            <span className="flex-1 min-w-0 flex flex-col gap-0.5">
              <span className="text-sm truncate">{a.file}</span>
              <span className="text-xs font-normal text-white/60">{`Uploaded ${shortDate(a.uploaded)}`}</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              label="View"
              aria-label={`View ${a.sponsor}’s upload for ${r.type}`}
              onClick={() => onView(a.id)}
              className="h-9 px-4"
            />
          </span>
        );
      },
    },
  ];

  return (
    <section className="rounded-[8px] p-6 isolate bg-surface-06 min-w-0">
      <GenericTable
        columns={columns}
        rows={rows}
        getKey={(r) => r.key}
        empty="No physical assets yet."
        headerCellClassName="bg-white/[0.08]"
        cellClassName="bg-white/[0.04] py-3.5"
      />
    </section>
  );
}
