"use client";

import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import Button from "@/components/common/button";
import type { ConfirmBlock as ConfirmBlockData } from "@/utils/types/organiser-agent";

interface ConfirmBlockProps {
  block: ConfirmBlockData;
  // Only the newest reply's confirmation can be answered, and not while a reply is due.
  active: boolean;
  // The API already called it expired.
  expired: boolean;
  onAnswer: (token: string, decision: "CONFIRM" | "CANCEL") => Promise<boolean>;
  // The changes are listed just above ("Changes to confirm"): the summary would only repeat them.
  hideSummary?: boolean;
}

// Confirm / Cancel for a change the agent previewed (Figma 8.3: on the preview card, 48px buttons 16px apart).
// Nothing changes until Confirm; the buttons go at expiresAt (10 minutes; Figma shows no countdown). The card around
// it is the caller's.
export default function ConfirmBlock({ block, active, expired, onAnswer, hideSummary = false }: ConfirmBlockProps) {
  const [now, setNow] = useState(() => Date.now());
  const [sending, setSending] = useState<"CONFIRM" | "CANCEL" | null>(null);

  const left = Date.parse(block.expiresAt) - now;
  const timedOut = Number.isNaN(left) || left <= 0;

  // Re-renders once at expiresAt, to take the buttons away.
  useEffect(() => {
    if (!active || timedOut) return;
    const timer = setTimeout(() => setNow(Date.now()), left + 50);
    return () => clearTimeout(timer);
  }, [active, timedOut, left]);

  // Set at once (state lags a render), so a double click answers only once.
  const lockRef = useRef(false);

  const answer = async (decision: "CONFIRM" | "CANCEL") => {
    if (lockRef.current) return;
    lockRef.current = true;
    setSending(decision);
    try {
      await onAnswer(block.token, decision);
    } finally {
      lockRef.current = false;
      setSending(null);
    }
  };

  const gone = expired || timedOut;
  const live = active && !gone;

  // An older reply's confirmation on a card that already lists the change: nothing left to show.
  if (hideSummary && !live && !(active && gone)) return null;

  return (
    <div className="w-full flex flex-col gap-4">
      {!hideSummary && <p className="text-sm leading-5 text-white break-words">{block.summary}</p>}
      {live ? (
        <div className="flex flex-wrap items-center gap-4 max-sm:gap-3 max-sm:*:grow">
          <Button
            variant="cta"
            label={sending === "CONFIRM" ? "Confirming…" : "Confirm"}
            onClick={() => void answer("CONFIRM")}
            disabled={sending !== null}
          />
          <Button
            variant="glass"
            label={sending === "CANCEL" ? "Cancelling…" : "Cancel"}
            onClick={() => void answer("CANCEL")}
            disabled={sending !== null}
            className="px-6"
          />
        </div>
      ) : (
        active &&
        gone && (
          <p className="flex items-center gap-1.5 text-xs leading-[19px] text-[#ffffff80]">
            <Clock className="size-3.5" aria-hidden="true" />
            This confirmation expired. Ask again to make the change.
          </p>
        )
      )}
    </div>
  );
}
