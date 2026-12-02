"use client";

import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import Modal from "@/components/common/modal";
import { CARD, OUTLINE_BUTTON } from "@/components/sponsor/styles";
import LegalSections, { effectiveOn } from "@/components/common/legal-sections";
import type { LegalDocument } from "@/utils/types/sponsor-profile";

interface LegalModalProps {
  // null when it couldn't be loaded with the page.
  doc: LegalDocument | null;
  // What the link said, for the title when the document is missing ("Sponsor Terms").
  label: string;
  isOpen: boolean;
  onClose: () => void;
}

// The terms or Privacy Policy, read on a sign-up's Review step without leaving the wizard.
export default function LegalModal({ doc, label, isOpen, onClose }: LegalModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className={cn(CARD, "max-w-[min(720px,calc(100vw-2rem))] max-h-[85vh] items-stretch gap-5 text-white")}
    >
      <div>
        <h2 className="font-display font-black uppercase text-[28px] leading-tight">{doc?.title ?? label}</h2>
        {doc && (
          <p className="text-sm text-[#a8a8a8] mt-1">
            Version {doc.version} · Effective {effectiveOn(doc.effectiveDate)}
          </p>
        )}
      </div>

      {doc ? (
        <LegalSections sections={doc.sections} className="min-h-0 overflow-y-auto pr-1" />
      ) : (
        <p className="text-[15px] text-[#d4d4d4]">We couldn’t load the {label} right now. Reload the page to try again.</p>
      )}

      <Button
        label="Close"
        onClick={onClose}
        className={cn(OUTLINE_BUTTON, "self-end h-11 px-5 rounded-[10px] text-[15px] font-semibold")}
      />
    </Modal>
  );
}
