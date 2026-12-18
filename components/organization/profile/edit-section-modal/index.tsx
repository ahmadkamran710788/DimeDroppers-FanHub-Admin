"use client";

import type { ReactNode } from "react";
import Button from "@/components/common/button";
import Modal from "@/components/common/modal";

interface EditSectionModalProps {
  isOpen: boolean;
  title: string;
  // Muted line under the title, e.g. where these details show.
  description?: string;
  saving: boolean;
  onCancel: () => void;
  onSave: () => void;
  // The section's field group (from components/organization/org-form).
  children: ReactNode;
}

// Dark dialog that edits one Profile section with the same fields as the Setup Wizard
// (redesign "Modal · Edit organization & team": header, fields, then Cancel / Save changes on the right).
export default function EditSectionModal({
  isOpen,
  title,
  description,
  saving,
  onCancel,
  onSave,
  children,
}: EditSectionModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={() => !saving && onCancel()} variant="dark">
      <div className="flex flex-col gap-2">
        <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">Edit {title}</h2>
        {description && <p className="text-sm leading-5 text-[#ffffffb3]">{description}</p>}
      </div>
      {children}
      {/* Figma "Footer": 24px above the 48px buttons, 16px between them. */}
      <div className="flex items-center justify-end gap-4 pt-6">
        <Button label="Cancel" variant="glass" onClick={onCancel} disabled={saving} className="px-6" />
        <Button label={saving ? "Saving…" : "Save changes"} variant="cta" onClick={onSave} disabled={saving} />
      </div>
    </Modal>
  );
}
