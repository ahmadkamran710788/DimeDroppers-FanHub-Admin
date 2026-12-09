import Button from "@/components/common/button";
import { cn } from "@/utils/cn";

interface SuggestionChipsProps {
  suggestions: string[];
  // Sends the picked suggestion as the organiser's message.
  onPick: (text: string) => void;
  disabled?: boolean;
  // "Suggestions" for a screen reader.
  label?: string;
  className?: string;
}

// Follow-ups the organiser can tap instead of typing, as violet pills.
export default function SuggestionChips({ suggestions, onPick, disabled, label = "Suggestions", className }: SuggestionChipsProps) {
  if (suggestions.length === 0) return null;
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {suggestions.map((text) => (
        <Button
          key={text}
          size="sm"
          label={text}
          onClick={() => onPick(text)}
          disabled={disabled}
          className="h-9 sm:h-10 px-4 sm:px-5 text-sm font-medium border border-[#8b6dff]/55 bg-[#8b6dff]/10 text-[#e2d8ff] hover:bg-[#8b6dff]/20"
        />
      ))}
    </div>
  );
}
