"use client";

import { useState } from "react";
import Button from "@/components/common/button";
import Modal from "@/components/common/modal";
import Textarea from "@/components/common/textarea";
import { CHANGE_NOTE_MAX, changeNoteSchema } from "@/components/organization/sponsors/physical-assets/schema";
import { validateAndSetErrors } from "@/utils/validation";

interface RequestChangesDialogProps {
  // The sponsor asked, or null when closed.
  sponsor: string | null;
  onClose: () => void;
  onSend: (note: string) => void;
}

// What the sponsor should fix in their artwork, from an asset's Request Changes. Figma has no frame for it (16.4c
// shows the request once sent), so it is the redesign's dark dialog, as on the Fan Wall's Reject.
export default function RequestChangesDialog({ sponsor, onClose, onSend }: RequestChangesDialogProps) {
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function close() {
    setNote("");
    setErrors({});
    onClose();
  }

  async function send() {
    if (!(await validateAndSetErrors(changeNoteSchema, { note }, setErrors))) return;
    onSend(note.trim());
    setNote("");
  }

  return (
    <Modal
      isOpen={sponsor !== null}
      onClose={close}
      variant="dark"
      className="max-w-[min(520px,calc(100vw-2rem))] rounded-[12px] p-6 bg-[#1c1c22] border-[#ffffff1f] shadow-[0px_8px_24px_0px_#00000066]"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">Request changes</h2>
        <p className="text-sm leading-5 text-white/70">{`${sponsor ?? "The sponsor"} is asked to upload new artwork.`}</p>
      </div>

      <Textarea
        label="What should the sponsor fix?"
        name="change-note"
        rows={4}
        maxLength={CHANGE_NOTE_MAX}
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          if (errors.note) setErrors((prev) => ({ ...prev, note: "" }));
        }}
        placeholder="e.g. Keep a 2-inch margin around the logo so it isn’t cut off when we hem the banner."
        error={errors.note}
      />

      <div className="flex justify-end gap-4">
        <Button variant="glass" label="Cancel" className="px-6" onClick={close} />
        <Button variant="cta" label="Send Request" onClick={send} />
      </div>
    </Modal>
  );
}
