import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface CardFrameProps {
  // Shown in capitals ("TEAMS (7)", "DONATION CAMPAIGN · TO CHANGE").
  title: string;
  // A small icon before the title.
  icon?: ReactNode;
  // E.g. "20 of 29 shown" beside the title.
  aside?: ReactNode;
  // One line under the title about what the card holds ("scorekeeper on 1, none on 8").
  subtitle?: string | null;
  children: ReactNode;
  // Red edge for a removal.
  tone?: "default" | "danger";
  className?: string;
}

// Figma "Data card": the box every card of an agent reply sits in, as wide as the conversation. A 1px #ffffff1a
// border, 8px corners, 16px inside and 16px between its parts, under a Medium 12/16 caption.
export default function CardFrame({ title, icon, aside, subtitle, children, tone = "default", className }: CardFrameProps) {
  return (
    <div
      className={cn(
        "w-full min-w-0 rounded-[8px] border p-4 max-sm:p-3 flex flex-col gap-4",
        tone === "danger" ? "border-[#ff9c9c]/40" : "border-[#ffffff1a]",
        className
      )}
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <h4 className="flex items-center gap-2 text-sm font-medium leading-4 uppercase text-[#ffffff99]">
            {icon}
            {title}
          </h4>
          {aside}
        </div>
        {subtitle && <p className="text-sm leading-[19px] text-[#ffffff80] break-words">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
