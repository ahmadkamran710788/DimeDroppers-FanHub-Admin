import Image from "next/image";
import { cn } from "@/utils/cn";

interface AgentAvatarProps {
  // Shown after the mark, e.g. "FanHub AI · Dec 8, 5:08 PM".
  label: string;
  className?: string;
}

// Figma "Meta" over each of FanHub AI's replies (and while it's working on one): the 18px fi:zap mark, then the
// name and time 8px after it in Regular 12/19, #ffffff80.
export default function AgentAvatar({ label, className }: AgentAvatarProps) {
  return (
    <span className={cn("flex items-center gap-2 text-xs leading-[19px] text-[#ffffff80]", className)}>
      <Image src="/icons/icon-zap.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" />
      {label}
    </span>
  );
}
