import Image from "next/image";
import { cn } from "@/utils/cn";

export type GameStatusTagState = "live" | "upcoming" | "final" | "postponed";

interface GameStatusTagProps {
  state: GameStatusTagState;
  label: string;
  // "sm": the table's 24px tag (Inter Medium 14/16). "md": the 32px one (Inter Medium 16/24), 24px on phones.
  size?: "sm" | "md";
  className?: string;
}

// Figma "Game status tag" (the mobile app's Live tag look), used for every game state: red with a dot while
// live, blue before the game, grey once final, orange when postponed or cancelled.
const FILL: Record<GameStatusTagState, string> = {
  live: "bg-[#ff5257]",
  upcoming: "bg-[#4f80ff]",
  final: "bg-[#61616b]",
  postponed: "bg-[#ed9426]",
};

export default function GameStatusTag({ state, label, size = "sm", className }: GameStatusTagProps) {
  const small = size === "sm";
  const live = state === "live";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 font-medium text-white whitespace-nowrap",
        // Small: Figma "Game status tag" Small, 24px tall, Inter Medium 14/16 (12px before the Dec 2026 update).
        small ? "py-1 rounded-[12px] text-sm leading-4" : "py-1 max-sm:py-0.5 rounded-[16px] text-base leading-6 max-sm:text-sm max-sm:leading-5",
        live ? "pl-1 pr-2" : "px-2",
        FILL[state],
        className
      )}
    >
      {live && (
        <Image
          src={small ? "/icons/icon-live-dot-sm.svg" : "/icons/icon-live-dot.svg"}
          alt=""
          width={small ? 12 : 16}
          height={small ? 12 : 16}
          className={small ? "size-3" : "size-4"}
        />
      )}
      {label}
    </span>
  );
}
