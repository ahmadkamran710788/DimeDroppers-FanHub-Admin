"use client";

import Button from "@/components/common/button";
import StatusPill from "@/components/common/status-pill";
import { BODY, HeadCell, RULE, SUB, TITLE } from "@/components/common/table-cells";
import ArtworkTile from "@/components/organization/sponsors/physical-assets/artwork-tile";
import {
  ARTWORK_STATUS,
  shortDate,
  typeAndSize,
  type ArtworkStatus,
  type PhysicalAsset,
} from "@/components/organization/sponsors/physical-assets/data";
import SponsorLogo from "@/components/organization/sponsors/sponsor-logo";
import { cn } from "@/utils/cn";

// Figma's columns (1492:15075): 256 / 232 / 304 / 152 / 128 = the card's 1072. The asset column takes any extra width.
const COLUMNS = "grid grid-cols-[minmax(256px,1fr)_232px_304px_152px_128px] @max-[1072px]:grid-cols-[minmax(0,256fr)_minmax(0,232fr)_minmax(0,304fr)_minmax(min-content,152fr)_minmax(min-content,128fr)]";

// A physical asset's artwork status as its Figma chip.
export function ArtworkChip({ status }: { status: ArtworkStatus }) {
  const chip = ARTWORK_STATUS[status];
  return <StatusPill label={chip.label} color={chip.fill} textClassName={chip.text} />;
}

interface AssetsTableProps {
  assets: PhysicalAsset[];
  onView: (id: string) => void;
}

// Physical assets (Figma 16.3, 1492:15074): each physical asset, the sponsor who bought it, what they uploaded and
// where its artwork stands, with View to open it.
export default function AssetsTable({ assets, onView }: AssetsTableProps) {
  return (
    <section className="rounded-[8px] p-6 isolate bg-surface-06 min-w-0">
      <div className="overflow-x-auto" data-stack="wide">
        <div className={COLUMNS} data-table>
          <HeadCell className="pl-4">Physical Asset</HeadCell>
          <HeadCell>Sponsor</HeadCell>
          <HeadCell>Sponsor’s Upload</HeadCell>
          <HeadCell>Status</HeadCell>
          <HeadCell className="justify-center pr-4">Actions</HeadCell>

          {assets.map((a) => (
            <div key={a.id} data-row className={cn("col-span-full grid grid-cols-subgrid items-center py-4 bg-[#ffffff0a]", RULE)}>
              <div data-main className="min-w-0 pl-4 pr-2 flex flex-col gap-1 break-words">
                <p className={TITLE}>{a.name}</p>
                <p className={SUB}>{typeAndSize(a)}</p>
              </div>

              <div data-label="Sponsor" data-wide className="min-w-0 px-2 flex items-center gap-2">
                {a.sponsor ? (
                  <>
                    <SponsorLogo name={a.sponsor.name} src={a.sponsor.logo} wholeTile />
                    <p className={cn(TITLE, "flex-1 min-w-0 break-words")}>{a.sponsor.name}</p>
                  </>
                ) : (
                  <p className="text-sm leading-5 text-white/50">No sponsor yet</p>
                )}
              </div>

              <div data-label="Sponsor’s upload" data-wide className="min-w-0 px-2 flex items-center gap-3">
                {a.sponsor && a.upload && <ArtworkTile sponsor={a.sponsor} size="thumb" />}
                {a.sponsor && (
                  <div className="flex-1 min-w-0 flex flex-col gap-1 break-words">
                    <p className={BODY}>{a.upload ? a.upload.file : "Not uploaded yet"}</p>
                    <p className={SUB}>{a.upload ? `Uploaded ${shortDate(a.upload.uploaded)}` : `Due ${shortDate(a.due)}`}</p>
                  </div>
                )}
              </div>

              <div data-label="Status" className="px-2 flex">{a.status && <ArtworkChip status={a.status} />}</div>

              <div data-menu className="pl-2 pr-4 flex justify-end">
                {a.sponsor && (
                  <Button variant="glass" label="View" aria-label={`View ${a.name}`} className="h-10 px-6" onClick={() => onView(a.id)} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
