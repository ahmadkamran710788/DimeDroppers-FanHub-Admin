import Image from "next/image";
import type { DragEventHandler } from "react";
import Button from "@/components/common/button";
import { cn } from "@/utils/cn";

// Remote (presigned) images are drawn as they are: no image host is configured for the optimizer.
const isRemote = (src: string) => src.startsWith("http");

interface WallTileProps {
  src: string;
  fan: string;
  onOpen: () => void;
  onRemove: () => void;
  disabled?: boolean;
  // Drag to reorder: this tile is being dragged / another one is over it.
  dragging?: boolean;
  dropTarget?: boolean;
  draggable: boolean;
  onDragStart: DragEventHandler;
  onDragEnd: DragEventHandler;
  onDragOver: DragEventHandler;
}

// One photo on the wall (Figma 14.2 "Fan Wall layout" tile): the photo with a drag handle, a remove button and the
// fan's name. The whole tile drags; the handle shows where to grab it.
export default function WallTile({
  src,
  fan,
  onOpen,
  onRemove,
  disabled,
  dragging,
  dropTarget,
  draggable,
  onDragStart,
  onDragEnd,
  onDragOver,
}: WallTileProps) {
  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      className={cn(
        "relative aspect-[262/328] rounded-[8px] overflow-clip text-white transition-opacity",
        dragging && "opacity-50",
        dropTarget && "ring-2 ring-[#638bfe]"
      )}
    >
      {/* The photo opens at full size: a clickable picture, not an action button. */}
      <button type="button" onClick={onOpen} aria-label={`Open ${fan}'s photo`} className="absolute inset-0 cursor-zoom-in">
        <Image src={src} alt={`Fan photo by ${fan}`} fill sizes="262px" unoptimized={isRemote(src)} className="object-cover" draggable={false} />
        <span aria-hidden className="absolute inset-0 bg-linear-to-b from-transparent from-35% to-[#000000d9]" />
      </button>

      <span
        aria-hidden
        className={cn(
          "absolute left-2 top-2 size-10 rounded-[8px] bg-[#00000099] flex items-center justify-center",
          draggable ? "cursor-grab active:cursor-grabbing" : "opacity-50"
        )}
      >
        <Image src="/icons/icon-drag-vertical-24.svg" alt="" width={24} height={24} className="size-6" draggable={false} />
      </span>
      <Button
        size="icon"
        icon={<Image src="/icons/icon-x-white-24.svg" alt="" width={24} height={24} className="size-6" />}
        aria-label={`Remove ${fan}'s photo from the Fan Wall`}
        onClick={onRemove}
        disabled={disabled}
        className="absolute right-2 top-2 rounded-[8px] bg-[#00000099] hover:bg-black/75"
      />

      <p className="absolute left-4 right-4 bottom-4 text-base font-semibold leading-6 truncate pointer-events-none">{fan}</p>
    </div>
  );
}
