import { Sparkles } from "lucide-react";
import { cn } from "@/utils/cn";

interface AgentAvatarProps {
  className?: string;
}

// FanHub AI's round mark beside its replies and while it's working on one.
export default function AgentAvatar({ className }: AgentAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-9 shrink-0 rounded-full border border-[#8b6dff]/50 bg-[#231c40] flex items-center justify-center",
        className
      )}
    >
      <Sparkles className="size-4 text-[#d9ccff]" />
    </span>
  );
}
