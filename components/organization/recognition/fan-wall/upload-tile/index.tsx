import Image from "next/image";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";

// Remote (presigned) images are drawn as they are: no image host is configured for the optimizer.
const isRemote = (src: string) => src.startsWith("http");

export const uploadDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

interface UploadTileProps {
  src: string;
  fan: string;
  createdAt: string;
  selected: boolean;
  onToggle: () => void;
  onAccept: () => void;
  onReject: () => void;
  onOpen: () => void;
  disabled?: boolean;
}

// One fan upload waiting for review (Figma 14.2 "Fan upload"): the photo with a select box, the fan and date,
// and Accept / Reject (on small phones, two to a row, only their tick and cross show).
export default function UploadTile({ src, fan, createdAt, selected, onToggle, onAccept, onReject, onOpen, disabled }: UploadTileProps) {
  return (
    <div className="relative aspect-[262/328] rounded-2xl overflow-clip text-white bg-[linear-gradient(64.0493deg,rgba(14,17,55,0.7)_-20.88%,rgba(35,143,255,0.7)_167.84%)]">
      {/* The photo opens at full size: a clickable picture, not an action button. */}
      <button type="button" onClick={onOpen} aria-label={`Open ${fan}'s photo`} className="absolute inset-0 cursor-zoom-in">
        <Image src={src} alt={`Fan photo by ${fan}`} fill sizes="262px" unoptimized={isRemote(src)} className="object-cover" />
        <span aria-hidden className="absolute inset-0 bg-linear-to-b from-transparent from-35% to-[#000000d9]" />
      </button>

      <Button
        size="icon"
        icon={<Checkbox variant="gradient-sm" checked={selected} />}
        role="checkbox"
        aria-checked={selected}
        aria-label={`Select ${fan}'s photo`}
        onClick={onToggle}
        className="absolute left-4 top-4 size-5 rounded-[4px] bg-transparent"
      />

      <div className="absolute inset-x-4 bottom-4 max-sm:inset-x-3 max-sm:bottom-3 flex flex-col gap-3 pointer-events-none">
        <div className="flex flex-col gap-1 min-w-0">
          <p className="text-base font-semibold leading-6 truncate">{fan}</p>
          <p className="text-xs leading-[19px] text-[#ffffffcc]">{uploadDate(createdAt)}</p>
        </div>
        <div className="flex gap-2 pointer-events-auto">
          <Button
            variant="primary"
            size="compact"
            label="Accept"
            iconFit
            icon={<Image src="/icons/icon-check-white-18.svg" alt="" width={18} height={18} className="size-[18px]" />}
            onClick={onAccept}
            disabled={disabled}
            className="flex-1 min-w-0 px-0 bg-[#63b762] text-base leading-6 max-[460px]:gap-0 max-[460px]:text-[0px] hover:brightness-110"
          />
          <Button
            variant="primary"
            size="compact"
            label="Reject"
            iconFit
            icon={<Image src="/icons/icon-x-white-18.svg" alt="" width={18} height={18} className="size-[18px]" />}
            onClick={onReject}
            disabled={disabled}
            className="flex-1 min-w-0 px-0 bg-[#f05c5c] text-base leading-6 max-[460px]:gap-0 max-[460px]:text-[0px] hover:brightness-110"
          />
        </div>
      </div>
    </div>
  );
}
