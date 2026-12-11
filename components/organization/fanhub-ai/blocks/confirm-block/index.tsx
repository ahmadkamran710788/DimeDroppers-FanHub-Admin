"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock, X } from "lucide-react";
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

// Confirm / Cancel for a change the agent previewed. Nothing changes until Confirm; the buttons go after
// expiresAt (10 minutes).
export default function ConfirmBlock({ block, active, expired, onAnswer, hideSummary = false }: ConfirmBlockProps) {
  const [now, setNow] = useState(() => Date.now());
  const [sending, setSending] = useState<"CONFIRM" | "CANCEL" | null>(null);

  // Ticks each second while it can be answered, for the countdown and to take the buttons away at expiresAt.
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);

  const left = Date.parse(block.expiresAt) - now;
  const timedOut = Number.isNaN(left) || left <= 0;
  const countdown = timedOut ? "" : `${Math.floor(left / 60_000)}:${String(Math.floor((left % 60_000) / 1000)).padStart(2, "0")}`;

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

  return (
    <div className="w-full rounded-[8px] border border-[#8b6dff]/40 bg-[#2a2148]/60 p-3 flex flex-col gap-3">
      {!hideSummary && <p className="text-sm text-white break-words">{block.summary}</p>}
      {live ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="cta"
            size="sm"
            label={sending === "CONFIRM" ? "Confirming…" : "Confirm"}
            icon={<Check className="size-4" />}
            onClick={() => void answer("CONFIRM")}
            disabled={sending !== null}
            className="h-9 px-4 text-sm"
          />
          <Button
            size="sm"
            label={sending === "CANCEL" ? "Cancelling…" : "Cancel"}
            icon={<X className="size-4" />}
            onClick={() => void answer("CANCEL")}
            disabled={sending !== null}
            className="h-9 px-4 text-sm"
          />
          <span className="ml-1 flex items-center gap-1 text-xs text-white/60 tabular-nums">
            <Clock className="size-3.5" aria-hidden="true" />
            {`Expires in ${countdown}`}
          </span>
        </div>
      ) : (
        active &&
        gone && (
          <p className="flex items-center gap-1.5 text-xs text-white/60">
            <Clock className="size-3.5" aria-hidden="true" />
            This confirmation expired. Ask again to make the change.
          </p>
        )
      )}
    </div>
  );
}
