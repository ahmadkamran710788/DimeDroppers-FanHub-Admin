import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface CardFrameProps {
  title: string;
  // A small icon before the title (e.g. what a change will do).
  icon?: ReactNode;
  // E.g. "3 more not shown" beside the title.
  aside?: ReactNode;
  children: ReactNode;
  // Red edge for a removal.
  tone?: "default" | "danger";
  className?: string;
}

// The box every card of an agent reply sits in.
export default function CardFrame({ title, icon, aside, children, tone = "default", className }: CardFrameProps) {
  return (
    <div
      className={cn(
        "w-full min-w-0 rounded-[14px] border bg-[#16122b] p-3.5 sm:p-4 flex flex-col gap-3",
        tone === "danger" ? "border-[#ff9c9c]/40" : "border-white/10",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h4 className="flex items-center gap-2 text-[13px] font-semibold text-white/75">
          {icon}
          {title.charAt(0).toUpperCase() + title.slice(1)}
        </h4>
        {aside}
      </div>
      {children}
    </div>
  );
}
