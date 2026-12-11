"use client";

import Button from "@/components/common/button";
import type { AgentOptionAction } from "@/utils/types/organiser-agent";
import { cn } from "@/utils/cn";

// The API takes at most this many picks in one message.
export const MAX_PICKS = 20;

interface PickBarProps {
  // How many are ticked, and how many could be.
  count: number;
  total: number;
  // The buttons to send the picks with ("Accept", "Reject"); none means one "Done".
  actions: Pick<AgentOptionAction, "id" | "label">[];
  // `null` for "Done".
  onAction: (actionId: string | null) => void;
  onToggleAll: () => void;
  disabled?: boolean;
  className?: string;
}

// Under choices that can be picked together: how many are ticked, Select all / Clear, and one button per action.
export default function PickBar({ count, total, actions, onAction, onToggleAll, disabled = false, className }: PickBarProps) {
  const all = count > 0 && count >= Math.min(total, MAX_PICKS);
  const buttons = actions.length > 0 ? actions : [{ id: null, label: "Done" }];

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2", className)}>
      <span className="flex items-center gap-3 text-xs text-white/60">
        <span aria-live="polite">{count > 0 ? `${count} selected` : "Tick the ones you want"}</span>
        {total > 1 && (
          <Button
            variant="text"
            size="sm"
            label={all ? "Clear" : total > MAX_PICKS ? `Select first ${MAX_PICKS}` : "Select all"}
            onClick={onToggleAll}
            disabled={disabled}
            className="h-auto px-0 text-xs text-[#b9a6ff] hover:text-white"
          />
        )}
      </span>
      <span className="flex flex-wrap gap-2">
        {buttons.map((action, i) => (
          <Button
            key={action.id ?? "done"}
            size="sm"
            variant={i === 0 ? "cta" : "outline"}
            label={count > 0 ? `${action.label} (${count})` : action.label}
            onClick={() => onAction(action.id)}
            disabled={disabled || count === 0}
            className="h-9 px-5 text-sm"
          />
        ))}
      </span>
    </div>
  );
}
