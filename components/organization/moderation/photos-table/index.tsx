"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";
import EmptyState from "@/components/common/empty-state";
import Loader from "@/components/common/loader";
import RowActionsMenu from "@/components/common/row-actions-menu";
import StatusPill from "@/components/common/status-pill";
import { PHOTO_STATUS, fmtDate } from "@/components/organization/moderation/data";
import type { ModeratedPhoto } from "@/components/organization/moderation/use-moderation";
import { cn } from "@/utils/cn";

// Photo + fan, status, what it means, date, actions. The photo and the note share any width over the minimum; narrower,
// the table scrolls sideways.
const COLUMNS = "grid grid-cols-[minmax(220px,1fr)_136px_minmax(244px,1.4fr)_128px_72px] min-w-[800px]";
const RULE = "shadow-[inset_0px_-1px_0px_0px_#ffffff33]";
const HEAD = "py-3 px-2 text-xs font-medium leading-4 uppercase text-[#ffffffb3] whitespace-nowrap";

interface PhotosTableProps {
  photos: ModeratedPhoto[];
  loading: boolean;
  error: string | null;
  // Some photos are hidden by the search or status filter.
  filtered: boolean;
  onRemove: (photo: ModeratedPhoto) => void;
}

// A 48px thumbnail, or the "no image" mark once moderation removed the photo.
function Thumb({ photo }: { photo: ModeratedPhoto }) {
  if (!photo.imageUrl) {
    return (
      <span className="size-12 shrink-0 rounded-[8px] bg-[#ffffff0f] flex items-center justify-center" aria-label="Photo removed">
        <ImageOff className="size-5 text-[#ffffff66]" strokeWidth={1.5} />
      </span>
    );
  }
  return (
    // A signed link from the API (any host), so it skips the image optimizer.
    <Image
      src={photo.imageUrl}
      alt={`Photo by ${photo.fanName}`}
      width={48}
      height={48}
      unoptimized
      className={cn("size-12 shrink-0 rounded-[8px] object-cover", photo.status === "HIDDEN" && "blur-[6px]")}
    />
  );
}

// Fan Wall photos Fan Hub moderation holds: waiting for the photo check, hidden after reports, or removed. A photo on
// the wall can still be taken off it; nothing here brings one back.
export default function PhotosTable({ photos, loading, error, filtered, onRemove }: PhotosTableProps) {
  return (
    <div className="overflow-x-auto" data-stack="wide">
      <div className={COLUMNS} data-table>
        <div data-head className={cn("col-span-full grid grid-cols-subgrid h-10 bg-[#ffffff14]", RULE)}>
          <span className={cn(HEAD, "pl-4")}>Photo</span>
          <span className={HEAD}>Status</span>
          <span className={HEAD}>What it means</span>
          <span className={HEAD}>Posted</span>
          <span className={cn(HEAD, "pr-4 text-right")}>Actions</span>
        </div>

        {loading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader />
          </div>
        ) : error ? (
          <p className="col-span-full py-12 text-center text-sm text-[#ff8080]">{error}</p>
        ) : photos.length === 0 ? (
          <div className="col-span-full py-6">
            <EmptyState
              size="sm"
              icon="/icons/nav/image.svg"
              iconSize={24}
              title={filtered ? "No photos match" : "Nothing held on your Fan Wall"}
              description={
                filtered ? "Try another search or status." : "Photos waiting for the photo check, hidden or removed by Fan Hub moderation show up here."
              }
            />
          </div>
        ) : (
          photos.map((photo) => {
            const status = PHOTO_STATUS[photo.status];
            return (
              <div key={photo.id} data-row className={cn("col-span-full grid grid-cols-subgrid items-center bg-[#ffffff0a]", RULE)}>
                <div data-main className="min-w-0 pl-4 pr-2 py-3 flex items-center gap-3">
                  <Thumb photo={photo} />
                  <div className="min-w-0 flex flex-col gap-1">
                    <span className="text-base font-semibold leading-6 text-white truncate">{photo.fanName}</span>
                    <span className="text-xs leading-[19px] text-[#ffffff99] truncate">
                      {photo.onWall ? `${photo.source} · On your wall` : `${photo.source} · In review`}
                    </span>
                  </div>
                </div>
                <span data-label="Status" className="px-2 py-3 flex">
                  <StatusPill label={status.label} color={status.color} textClassName={status.text} />
                </span>
                <div data-label="What it means" data-wide className="min-w-0 px-2 py-3 flex flex-col items-start gap-1.5">
                  {photo.reason && (
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <StatusPill
                        label={photo.reason.label}
                        color={photo.reason.color}
                        className="@max-[800px]:h-auto sm:@max-[800px]:min-h-6 @max-[800px]:max-w-full sm:@max-[800px]:py-1 @max-[800px]:rounded-xl"
                        textClassName={cn(photo.reason.text, "@max-[800px]:whitespace-normal")}
                      />
                      {photo.reportCount > 0 && (
                        <span className="text-xs leading-4 text-[#ffffff99] whitespace-nowrap">
                          {photo.reportCount} {photo.reportCount === 1 ? "report" : "reports"}
                        </span>
                      )}
                    </span>
                  )}
                  <span className="text-sm leading-5 text-[#ffffffcc]">{status.note}</span>
                </div>
                <span data-label="Posted" className="px-2 py-3 text-sm leading-5 text-white whitespace-nowrap">{fmtDate(photo.date)}</span>
                <div data-menu className="pl-2 pr-4 py-3 flex justify-end">
                  {photo.onWall ? (
                    <RowActionsMenu
                      ariaLabel={`Actions for the photo by ${photo.fanName}`}
                      className="aria-expanded:border-white aria-expanded:bg-[#ffffff1f]"
                      items={[{ label: "Remove from wall", variant: "destructive", onSelect: () => onRemove(photo) }]}
                    />
                  ) : (
                    <span className="text-sm leading-5 text-[#ffffff66]" title="Fan Hub moderation holds this photo">
                      —
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
