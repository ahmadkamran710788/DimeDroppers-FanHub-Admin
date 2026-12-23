"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";
import ConfirmModal from "@/components/common/confirm-modal";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import EventSelect from "@/components/organization/event-select";
import RejectDialog, { type RejectPhoto } from "@/components/organization/recognition/fan-wall/reject-dialog";
import UploadTile, { uploadDate } from "@/components/organization/recognition/fan-wall/upload-tile";
import WallTile from "@/components/organization/recognition/fan-wall/wall-tile";
import PhotoPreview, { type PhotoPreviewItem } from "@/components/organization/recognition/photo-preview";
import { useFanWall, wallImageOf } from "@/components/organization/recognition/use-fan-wall";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSelectedEvent } from "@/context/selected-event";
import { registerPhotoboothImageCache } from "@/utils/photobooth-image-cache";

// The fan app preview has no API yet.
const comingSoon = () => toast("Coming soon.");

const GRID = "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6";

// A section's title and description (Figma's 64px "Header"), with buttons on the right.
function SectionHeader({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">{title}</h3>
        <p className="text-base leading-6 text-[#ffffffb3]">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-4 shrink-0">{actions}</div>}
    </div>
  );
}

// "2 selected" with Reject 2 / Accept 2 (Figma 14.2 option A): in place of the uploads' header while photos are
// ticked. The box clears the selection.
function SelectionRow({ count, onClear, onReject, onAccept, disabled }: { count: number; onClear: () => void; onReject: () => void; onAccept: () => void; disabled: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        size="icon"
        icon={<Checkbox variant="gradient-sm" checked />}
        role="checkbox"
        aria-checked
        aria-label="Clear the selection"
        onClick={onClear}
        className="size-5 rounded-[4px] bg-transparent"
      />
      <p className="text-base font-semibold leading-6 text-white">{`${count} selected`}</p>
      <span className="flex-1" />
      <Button
        variant="primary"
        label={`Reject ${count}`}
        iconFit
        icon={<Image src="/icons/icon-x-white-16.svg" alt="" width={16} height={16} className="size-4" />}
        onClick={onReject}
        disabled={disabled}
        className="min-w-0 px-4 gap-1.5 leading-6 bg-[#f05c5c] hover:brightness-110"
      />
      <Button
        variant="primary"
        label={`Accept ${count}`}
        iconFit
        icon={<Image src="/icons/icon-check-white-16.svg" alt="" width={16} height={16} className="size-4" />}
        onClick={onAccept}
        disabled={disabled}
        className="min-w-0 px-4 gap-1.5 leading-6 bg-[#63b762] hover:brightness-110"
      />
    </div>
  );
}

// Fan wall photos (Figma 14.2): the photos fans uploaded from the app, to accept onto the wall or reject (one at a
// time or ticked together), then the wall itself, dragged into order. Everything is saved as it happens.
export default function FanWall() {
  // Ticked uploads (by draft id) and the photos the reject dialog is open for.
  const [selected, setSelected] = useState<string[]>([]);
  const [rejecting, setRejecting] = useState<RejectPhoto[]>([]);
  // A wall photo being dragged to a new place in the wall.
  const [drag, setDrag] = useState<string | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  // The photo shown at full size, from a click on a tile.
  const [preview, setPreview] = useState<PhotoPreviewItem | null>(null);
  const { org } = useAuth();
  const isTournament = orgKindOf(org) === "tournament";
  // A tournament reviews one event's uploads at a time (the shared event picker).
  const { event, setEvent } = useSelectedEvent();
  const fw = useFanWall(isTournament ? event?.id : undefined);

  // Each fan image is downloaded once per browser instead of on every load (see utils/photobooth-image-cache).
  useEffect(registerPhotoboothImageCache, []);

  // A photo Fan Hub moderation removed has no image left to review; it is listed on the Moderation page instead.
  const drafts = (fw.gallery?.items ?? []).filter((d): d is typeof d & { imageUrl: string } => !!d.imageUrl);
  const pagination = fw.gallery?.pagination;
  // Only photos still on this page count as ticked (a reload drops the reviewed ones).
  const ticked = drafts.filter((d) => selected.includes(d.id));
  const photoOf = (d: (typeof drafts)[number]): RejectPhoto => ({ id: d.id, src: d.imageUrl, fan: d.fan?.name ?? "A fan", createdAt: d.createdAt });

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const review = async (ids: string[], decision: "accept" | "reject") => {
    await (decision === "accept" ? fw.accept(ids) : fw.reject(ids));
    setSelected((s) => s.filter((x) => !ids.includes(x)));
  };

  // A drop on the wall moves the dragged photo there.
  const dropAt = (index: number | null) => {
    const id = drag;
    setDrag(null);
    setOverIndex(null);
    if (!id || fw.busy) return;
    void fw.move(id, index ?? fw.wall.length);
  };

  const eventPicker = isTournament && (
    <EventSelect value={event?.id ?? ""} onChange={(id, name) => setEvent(id ? { id, name } : null)} allowAll={false} selectedName={event?.name} />
  );

  return (
    <div className="flex flex-col gap-10">
      {/* Fan uploads */}
      <div className="flex flex-col gap-6">
        {ticked.length > 0 ? (
          <SelectionRow
            count={ticked.length}
            onClear={() => setSelected([])}
            onReject={() => setRejecting(ticked.map(photoOf))}
            onAccept={() => void review(ticked.map((d) => d.id), "accept")}
            disabled={fw.busy}
          />
        ) : (
          // Figma puts the uploads 40px under the header and 24px under the selection row.
          <div className="mb-4">
            <SectionHeader
              title={`Fan uploads (${pagination?.total ?? 0})`}
              description="Photos fans uploaded from the app. Accept a photo to add it to the Fan Wall. New photo booth photos go to the Fan Wall on their own."
              actions={eventPicker}
            />
          </div>
        )}

        {isTournament && !event ? (
          <p className="py-10 text-center text-sm text-white/60">Pick an event to see its fan uploads.</p>
        ) : fw.galleryLoading ? (
          <Loader />
        ) : fw.galleryError ? (
          <p className="py-10 text-center text-sm text-error">{fw.galleryError}</p>
        ) : drafts.length > 0 ? (
          <>
            <div className={GRID}>
              {drafts.map((d) => {
                const photo = photoOf(d);
                return (
                  <UploadTile
                    key={d.id}
                    src={photo.src}
                    fan={photo.fan}
                    createdAt={d.createdAt}
                    selected={selected.includes(d.id)}
                    onToggle={() => toggle(d.id)}
                    onAccept={() => void review([d.id], "accept")}
                    onReject={() => setRejecting([photo])}
                    onOpen={() => setPreview({ src: photo.src, alt: `Fan photo by ${photo.fan}`, caption: photo.fan, subcaption: uploadDate(d.createdAt) })}
                    disabled={fw.busy}
                  />
                );
              })}
            </div>
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs leading-[19px] text-[#ffffff99]">
                  {`Showing ${(pagination.page - 1) * pagination.limit + 1} to ${Math.min(pagination.page * pagination.limit, pagination.total)} of ${pagination.total}`}
                </span>
                <Pagination page={pagination.page} pageCount={pagination.totalPages} onChange={fw.setPage} />
              </div>
            )}
          </>
        ) : (
          <p className="py-10 text-center text-sm text-white/50">No fan uploads waiting for review.</p>
        )}
      </div>

      {/* The wall */}
      <div className="flex flex-col gap-10">
        <SectionHeader
          title={`Fan Wall layout (${fw.wall.length})`}
          description="Drag photos to arrange the order they appear on the Fan Wall. Changes are saved as you make them."
          actions={
            <>
              <Button variant="glass" label="Preview On Fan App" onClick={comingSoon} className="px-6" />
              <Button
                variant="glass"
                label="Clear All"
                onClick={() => setConfirmClear(true)}
                disabled={fw.wall.length === 0 || fw.busy}
                className="px-6"
              />
            </>
          }
        />
        {fw.wallLoading ? (
          <Loader />
        ) : fw.wallError ? (
          <p className="py-10 text-center text-sm text-error">{fw.wallError}</p>
        ) : fw.wall.length === 0 ? (
          <p className="py-10 text-center text-sm text-white/50">Accept fan uploads to add them here; new photo booth photos appear on their own.</p>
        ) : (
          <div className={GRID} onDragOver={(e) => e.preventDefault()} onDrop={() => dropAt(overIndex)}>
            {fw.wall.map((item, i) => {
              const { src, fan } = wallImageOf(item);
              return src ? (
                <WallTile
                  key={item.id}
                  src={src}
                  fan={fan}
                  onOpen={() => setPreview({ src, alt: `Fan photo by ${fan}`, caption: fan })}
                  onRemove={() => void fw.remove([item.id])}
                  disabled={fw.busy}
                  dragging={drag === item.id}
                  dropTarget={drag !== null && drag !== item.id && overIndex === i}
                  draggable={!fw.busy}
                  onDragStart={() => setDrag(item.id)}
                  onDragEnd={() => {
                    setDrag(null);
                    setOverIndex(null);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOverIndex(i);
                  }}
                />
              ) : null;
            })}
          </div>
        )}
      </div>

      <RejectDialog photos={rejecting} onClose={() => setRejecting([])} onReject={(ids) => review(ids, "reject")} />

      <ConfirmModal
        isOpen={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear the fan wall?"
        message={`All ${fw.wall.length} photos will be removed from the Fan Wall. Fan uploads go back to Pending, so you can accept them again.`}
        confirmLabel="Clear All"
        busyLabel="Clearing…"
        destructive
        onConfirm={async () => {
          await fw.remove(fw.wall.map((i) => i.id));
          return true;
        }}
      />

      <PhotoPreview photo={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
