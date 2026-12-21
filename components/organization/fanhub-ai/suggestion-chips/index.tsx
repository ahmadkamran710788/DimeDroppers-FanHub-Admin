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

// Figma "Suggestion": things the organiser can tap instead of typing, as outlined pills (16px across, 8px down,
// a 1px #ffffff33 border, Medium 16/24), 8px apart.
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
          className="h-auto px-4 py-2 rounded-[20px] border border-[#ffffff33] bg-transparent text-base font-medium leading-6 text-white hover:bg-white/[0.06]"
        />
      ))}
    </div>
  );
}
