"use client";

import { useState } from "react";
import Button from "@/components/common/button";
import Modal from "@/components/common/modal";
import ModalActions from "@/components/common/modal-actions";
import Textarea from "@/components/common/textarea";
import type { GameRequestConfig } from "@/components/organization/requests/config";
import { reviewNoteSchema } from "@/components/organization/requests/schema";
import apiCall from "@/utils/api-call";
import type { GameRequest } from "@/utils/types/game-request";
import { validateAndSetErrors } from "@/utils/validation";

// Until the game is live a decision can be switched with the same two calls (manager's rule; there is no revoke):
// accept on a REJECTED request makes the fan the official, reject on an ACCEPTED one clears them from the game.
export type ReviewAction = "accept" | "reject";

const WORDING: Record<ReviewAction, { title: string; confirm: string; busy: string; done: string }> = {
  accept: { title: "Approve Request", confirm: "Approve", busy: "Approving…", done: "Request approved" },
  reject: { title: "Reject Request", confirm: "Reject", busy: "Rejecting…", done: "Request rejected" },
};

interface ReviewRequestModalProps {
  config: GameRequestConfig;
  /** The request being approved or rejected; null = closed. */
  target: GameRequest | null;
  action: ReviewAction;
  onClose: () => void;
  onDone: () => void;
}

// Approve or reject a per-game scorekeeper / videographer request (or switch an earlier decision), with an
// optional note (shown to the fan).
export default function ReviewRequestModal({ config, target, action, onClose, onDone }: ReviewRequestModalProps) {
  const role = config.role.toLowerCase();
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const isAccept = action === "accept";
  const wording = WORDING[action];

  const handleClose = () => {
    if (loading) return;
    setNote("");
    setErrors({});
    onClose();
  };

  const handleConfirm = async () => {
    if (!target) return;
    if (!(await validateAndSetErrors(reviewNoteSchema, { reviewNote: note }, setErrors))) return;

    setLoading(true);
    const result = await apiCall({
      endpoint: isAccept ? config.endpoints.accept(target.id) : config.endpoints.reject(target.id),
      method: "POST",
      data: note.trim() ? { reviewNote: note.trim() } : {},
      showSuccessToast: true,
      successMessage: wording.done,
    });
    setLoading(false);

    if (result.success) {
      setNote("");
      setErrors({});
      onClose();
      onDone();
    }
  };

  const name = target?.fan.name?.trim() || target?.fan.email || "this fan";
  const game = target?.game.title ?? "this game";

  return (
    <Modal isOpen={!!target} onClose={handleClose} title={wording.title}>
      <div className="w-full flex flex-col gap-6">
        <p className="text-midnight-navy/80 text-base leading-6">
          {isAccept ? (
            <>
              Make <span className="font-semibold">{name}</span> the official {role} for{" "}
              <span className="font-semibold">{game}</span>?
              {target && !target.inPool && ` They'll also be added to your ${role} pool.`} This replaces any {role}{" "}
              already assigned to the game.
            </>
          ) : target?.status === "ACCEPTED" ? (
            <>
              Reject <span className="font-semibold">{name}</span> as the official {role} for{" "}
              <span className="font-semibold">{game}</span>? Their request moves to Rejected, and you can approve
              someone else. You can change this until the game goes live.
            </>
          ) : (
            <>
              Reject <span className="font-semibold">{name}</span>&apos;s request to {config.duty} for{" "}
              <span className="font-semibold">{game}</span>? They can ask again later.
            </>
          )}
        </p>
        <Textarea
          variant="onLight"
          label={isAccept ? "Note (optional)" : "Note to the fan (optional)"}
          name="reviewNote"
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (errors.reviewNote) setErrors((prev) => ({ ...prev, reviewNote: "" }));
          }}
          placeholder={isAccept ? "e.g. Thanks, see you at the gym" : "e.g. Already covered by our staff"}
          maxLength={500}
          rows={3}
          error={errors.reviewNote}
        />
        <ModalActions>
          <Button label="Cancel" variant="secondary" onClick={handleClose} disabled={loading} fullWidth />
          <Button
            label={loading ? wording.busy : wording.confirm}
            variant={isAccept ? "cta" : "danger"}
            onClick={handleConfirm}
            disabled={loading}
            fullWidth
          />
        </ModalActions>
      </div>
    </Modal>
  );
}
