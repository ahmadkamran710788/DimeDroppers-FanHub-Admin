"use client";

import Image from "next/image";
import { useState } from "react";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";
import Modal from "@/components/common/modal";
import { uploadDate } from "@/components/organization/recognition/fan-wall/upload-tile";

export interface RejectPhoto {
  id: string;
  src: string;
  fan: string;
  createdAt: string;
}

// Figma's reasons. The reject API takes no reason and tells the fan nothing yet, so they are shown greyed out.
const REASONS = ["Not from one of our games", "Blurry or hard to see", "Not right for the Fan Wall", "Other"];

// Remote (presigned) images are drawn as they are: no image host is configured for the optimizer.
const isRemote = (src: string) => src.startsWith("http");

interface RejectDialogProps {
  // The photos to reject: one from a tile's Reject, several from the selection's "Reject N".
  photos: RejectPhoto[];
  onClose: () => void;
  onReject: (ids: string[]) => Promise<void>;
}

// "Reject this photo?" (Figma 14.2 option B): the photo, the reasons and Reject Photo.
export default function RejectDialog({ photos, onClose, onReject }: RejectDialogProps) {
  const [busy, setBusy] = useState(false);
  const one = photos.length === 1 ? photos[0] : null;

  const reject = async () => {
    setBusy(true);
    await onReject(photos.map((p) => p.id));
    setBusy(false);
    onClose();
  };

  return (
    <Modal
      isOpen={photos.length > 0}
      onClose={onClose}
      variant="dark"
      // Figma's dialog: 520px, 24px padding inside a 1px border, 12px corners.
      className="max-w-[min(520px,calc(100vw-2rem))] rounded-[12px] p-6 bg-[#1c1c22] border-[#ffffff1f] shadow-[0px_8px_24px_0px_#00000066]"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">
          {one ? "Reject this photo?" : `Reject ${photos.length} photos?`}
        </h2>
        <p className="text-sm leading-5 text-[#ffffffb3]">
          {one ? `${one.fan}'s photo won't go on the Fan Wall.` : "These photos won't go on the Fan Wall."}
        </p>
      </div>

      {one ? (
        <div className="flex items-center gap-3">
          <span className="relative size-16 shrink-0 rounded-[8px] overflow-hidden">
            <Image src={one.src} alt="" fill sizes="64px" unoptimized={isRemote(one.src)} className="object-cover" />
          </span>
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <p className="text-base font-semibold leading-6 text-white truncate">{one.fan}</p>
            <p className="text-xs leading-[19px] text-[#ffffffb3]">{uploadDate(one.createdAt)}</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {photos.map((p) => (
            <span key={p.id} className="relative size-16 shrink-0 rounded-[8px] overflow-hidden" title={p.fan}>
              <Image src={p.src} alt={`Fan photo by ${p.fan}`} fill sizes="64px" unoptimized={isRemote(p.src)} className="object-cover" />
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-base font-medium leading-6 text-white">
          Reason
          <span className="text-xs font-normal leading-[19px] text-white/50">Coming soon</span>
        </p>
        {REASONS.map((reason) => (
          <div key={reason} className="flex items-center gap-3 opacity-50">
            <Checkbox variant="gradient-sm" checked={false} className="border-[#ffffff59]" />
            <span className="text-sm leading-5 text-white">{reason}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-4">
        <Button variant="glass" label="Cancel" onClick={onClose} className="px-6" />
        <Button variant="cta" label={busy ? "Rejecting…" : one ? "Reject Photo" : "Reject Photos"} onClick={reject} disabled={busy} />
      </div>
    </Modal>
  );
}
