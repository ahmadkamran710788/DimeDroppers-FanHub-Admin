import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface EmptyStateProps {
  // Path of the icon shown in the circle (e.g. /icons/icon-video-muted.svg).
  icon: string;
  // The icon's own size in px (the Figma one is 26).
  iconSize?: number;
  title: string;
  description?: string;
  // An optional action under the text, e.g. a "View schedule" button.
  action?: ReactNode;
  className?: string;
  // Override the title / description type, e.g. FanHub AI's "Ask your agent" at 16/24 with a 16/24 line under it.
  titleClassName?: string;
  descriptionClassName?: string;
}

// Figma "Empty state" (shared): the icon in a 56px circle, the title, a line under it and an optional
// secondary action, centred with 16px between them.
export default function EmptyState({ icon, iconSize = 26, title, description, action, className, titleClassName, descriptionClassName }: EmptyStateProps) {
  return (
    <div className={cn("w-full flex flex-col items-center gap-4 pt-6 pb-4 text-center", className)}>
      <span className="size-14 shrink-0 rounded-full bg-[#ffffff0f] flex items-center justify-center">
        <Image src={icon} alt="" width={iconSize} height={iconSize} />
      </span>
      <p className={cn("text-xl font-semibold leading-6 text-white", titleClassName)}>{title}</p>
      {description && <p className={cn("text-base leading-[19px] text-[#a8a8b3]", descriptionClassName)}>{description}</p>}
      {action}
    </div>
  );
}
