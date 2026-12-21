"use client";

import EmptyState from "@/components/common/empty-state";
import { STARTERS } from "@/components/organization/fanhub-ai/data";
import SuggestionChips from "@/components/organization/fanhub-ai/suggestion-chips";

interface WelcomeScreenProps {
  // Sends the picked suggestion's prompt as the first message.
  onPick: (prompt: string) => void;
  disabled: boolean;
}

// A new chat (Figma 8.1): the shared empty state ("Ask your agent" and what it can do), then five suggestions
// 8px under it, centred in a 560px row.
export default function WelcomeScreen({ onPick, disabled }: WelcomeScreenProps) {
  const promptOf = (label: string) => STARTERS.find((s) => s.label === label)?.prompt ?? label;
  return (
    <div className="m-auto w-full flex flex-col items-center gap-2">
      <EmptyState
        icon="/icons/icon-zap.svg"
        iconSize={24}
        title="Ask your agent"
        description="It looks up, adds and changes your games, teams, campaigns and tickets, only in your organization. Nothing changes until you confirm."
        // 16/24 title and line, the line wrapping at Figma's 522px.
        size="sm"
        className="max-w-[522px]"
      />
      <SuggestionChips
        suggestions={STARTERS.map((s) => s.label)}
        onPick={(label) => onPick(promptOf(label))}
        disabled={disabled}
        className="w-full max-w-[560px] justify-center"
      />
    </div>
  );
}
