import type { ReactNode } from "react";
import Image from "next/image";
import Button from "@/components/common/button";
import StatusChip, { type LinkStatus } from "@/components/organization/external-links/status-chip";
import { cn } from "@/utils/cn";

interface LinkCardProps {
  title: string;
  description: string;
  status: LinkStatus;
  // The provider logo in its 96×64 box (Ticketing, Streaming, Team store).
  logo?: { src: string; alt: string; inset: string; crop?: string };
  // "Last checked …" / "Not saved yet" beside Save.
  footer: string;
  saveLabel: string;
  saving: boolean;
  // There is a change that may be saved (Save stays the gradient one while it saves).
  canSave: boolean;
  onSave: () => void;
  // The card's fields, each a 24px gap apart.
  children: ReactNode;
}

// The link field's label, and its border: red while its tested link fails (Figma 6.2), purple while it differs
// from the saved one (6.3).
export const LINK_LABEL_CLASS = "leading-6 text-white";
export const linkInputClass = (state: { dirty: boolean; failed?: boolean }) =>
  cn(
    "truncate placeholder:text-[rgba(11,28,45,0.5)]",
    state.failed
      ? "border-[#f24d4d] focus:border-[#f24d4d]"
      : state.dirty && "border-[#c78cff] focus:border-[#c78cff]"
  );

// Figma External Links card (6.1–6.3, 1025:5458): the provider logo when there is one, the title, description and
// status chip, the card's fields, and the footer note beside Save. Save is the grey button at 40% until there is
// something to save, then the gradient one.
export default function LinkCard({
  title,
  description,
  status,
  logo,
  footer,
  saveLabel,
  saving,
  canSave,
  onSave,
  children,
}: LinkCardProps) {
  return (
    <section className="w-full rounded-[8px] bg-[#ffffff0f] backdrop-blur-[24px] p-4 sm:p-6 flex flex-col gap-6 overflow-hidden isolate">
      {/* Figma: the logo, text and chip are top-aligned; the chip sits in a 36px row, level with the title. */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        {logo && (
          <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-[8px] border border-[#ffffff1a] bg-[#ffffff0f]">
            <div className={cn("absolute overflow-hidden", logo.inset)}>
              <div className={cn("absolute", logo.crop ?? "inset-0")}>
                <Image src={logo.src} alt={logo.alt} fill sizes="80px" className="object-fill" />
              </div>
            </div>
          </div>
        )}
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">{title}</h2>
          <p className="text-base leading-6 text-[#ffffffb3]">{description}</p>
        </div>
        <StatusChip status={status} />
      </div>

      {children}

      {/* On phones: the note, then Save across the card. An empty note keeps its place for screen readers, without its gap. */}
      <div className="flex max-sm:flex-col sm:flex-wrap sm:items-center justify-between gap-4 max-sm:gap-3">
        <p className="text-sm leading-5 text-[#ffffff80] max-sm:empty:-mb-3" aria-live="polite">
          {footer}
        </p>
        <Button
          variant={canSave ? "cta" : "glass"}
          label={saving ? "Saving…" : saveLabel}
          onClick={onSave}
          disabled={!canSave || saving}
          className="px-6 whitespace-nowrap disabled:opacity-40"
        />
      </div>
    </section>
  );
}
