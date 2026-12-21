import { cn } from "@/utils/cn";

interface UserMessageProps {
  text: string;
  // "Dec 8, 5:08 PM", or "Sending…" until the thread has it.
  time: string;
  className?: string;
}

// Figma "Message · you": the organiser's message on the right, "You · Dec 8, 5:08 PM" (Regular 12/19, #ffffff80)
// 4px over a CTA-gradient bubble (16px across, 8px down, 16px corners but the bottom right's 4px, Regular 16/24).
export default function UserMessage({ text, time, className }: UserMessageProps) {
  return (
    <div className={cn("w-full flex flex-col items-end gap-1", className)}>
      <span className="text-xs leading-[19px] text-[#ffffff80]">{`You · ${time}`}</span>
      <p
        className="max-w-[80%] px-4 py-2 rounded-[16px] rounded-br-[4px] text-base leading-6 text-white whitespace-pre-line break-words"
        // Stretched to the bubble, as Figma draws the gradient at every width.
        style={{ backgroundImage: "var(--gradient-cta-button)", backgroundSize: "100% 100%" }}
      >
        {text}
      </p>
    </div>
  );
}
