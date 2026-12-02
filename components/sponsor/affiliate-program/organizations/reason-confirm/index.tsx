"use client";

import { useState } from "react";
import ConfirmModal from "@/components/common/confirm-modal";
import Textarea from "@/components/common/textarea";

interface ReasonConfirmProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmLabel: string;
  busyLabel: string;
  // The optional reason (trimmed, null when empty); resolves true when it worked.
  onConfirm: (reason: string | null) => Promise<boolean>;
  destructive?: boolean;
}

// A yes/no question with an optional reason (≤ 500 characters): ending an organization link, declining or
// removing a merchant, re-issuing or revoking a QR code.
export default function ReasonConfirm({
  isOpen,
  onClose,
  title,
  message,
  confirmLabel,
  busyLabel,
  onConfirm,
  destructive = true,
}: ReasonConfirmProps) {
  const [reason, setReason] = useState("");
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={() => {
        setReason("");
        onClose();
      }}
      title={title}
      message={message}
      confirmLabel={confirmLabel}
      busyLabel={busyLabel}
      destructive={destructive}
      onConfirm={async () => {
        const done = await onConfirm(reason.trim() || null);
        if (done) setReason("");
        return done;
      }}
    >
      <Textarea
        label="Reason (optional)"
        name="affiliate-reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        rows={3}
        variant="onLight"
        className="w-full"
      />
    </ConfirmModal>
  );
}
