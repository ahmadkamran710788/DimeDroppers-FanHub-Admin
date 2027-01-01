import type { ReactNode } from "react";
import Button from "@/components/common/button";

interface ProfileSectionProps {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}

// Read-only card on the Profile page (redesign "Card · …"): the title, a small Edit button, and the saved values.
export default function ProfileSection({ title, onEdit, children }: ProfileSectionProps) {
  return (
    // `isolate`, not a backdrop blur: behind the card is only the already-blurred page background (see SectionCard).
    <section className="w-full rounded-[8px] p-4 sm:p-6 flex flex-col gap-4 isolate bg-[#ffffff0f]">
      <div className="flex items-center justify-between gap-4">
        <h3 className="min-w-0 wrap-break-word font-display font-extrabold text-2xl leading-7 sm:text-[28px] sm:leading-9 uppercase text-white">
          {title}
        </h3>
        {/* Figma 9.1 "Edit": the 78x40 glass button, its label 24px in from each side. The browser draws "Edit"
            1px narrower than Figma, hence the min width. */}
        <Button
          variant="glass"
          size="compact"
          label="Edit"
          aria-label={`Edit ${title.toLowerCase()}`}
          onClick={onEdit}
          className="shrink-0 min-w-[78px] px-6"
        />
      </div>
      {children}
    </section>
  );
}
