import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface SideCardProps {
  // E.g. "Next Game". Left out when the caller draws its own header row.
  title?: string;
  // Shown at the end of the title row (the Calendar's "Today").
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

// Figma "Button C" panel of the Schedule page (Next Game, Calendar, Schedule tools and the games panel): 8% white,
// 8px corners, 24px padding (16px on phones) and gaps, a 28px display-face title on a 36px line. `isolate` instead of the design's backdrop blur
// (the page background behind it is already blurred).
export default function SideCard({ title, action, children, className }: SideCardProps) {
  return (
    <section className={cn("w-full rounded-[8px] bg-[#ffffff14] p-4 sm:p-6 flex flex-col gap-6 isolate", className)}>
      {title && (
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white whitespace-nowrap">
            {title}
          </h3>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
