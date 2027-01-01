import Image from "next/image";
import type { ReactNode } from "react";
import Button from "@/components/common/button";
import { cn } from "@/utils/cn";

interface PanelHeaderProps {
  title: string;
  // Left out where there is nothing to go back to.
  onBack?: () => void;
  backLabel?: string;
  // Extra classes for the back arrow, e.g. lg:hidden where the split view keeps the list in sight.
  backClassName?: string;
  // Shown after the title, e.g. a count.
  children?: ReactNode;
}

// Figma 7.2–7.4 "Panel header" over the right pane: a back arrow and the uppercase title, 24px from the sides,
// 80px tall like the inbox header beside it, with a rule under it.
export default function PanelHeader({ title, onBack, backLabel = "Back", backClassName, children }: PanelHeaderProps) {
  return (
    <div className="shrink-0 flex items-center gap-4 max-sm:gap-3 p-4 sm:px-6 sm:py-0 sm:h-20 border-b border-[#ffffff14]">
      {onBack && (
        <Button
          variant="text"
          size="icon"
          icon={<Image src="/icons/icon-arrow-left-24.svg" alt="" width={24} height={24} />}
          onClick={onBack}
          aria-label={backLabel}
          className={cn("cursor-pointer size-6 rounded-[4px] hover:opacity-80", backClassName)}
        />
      )}
      <h3 className="min-w-0 truncate max-sm:whitespace-normal max-sm:wrap-break-word font-display font-extrabold text-2xl leading-7 sm:text-[28px] sm:leading-9 uppercase text-white">{title}</h3>
      {children}
    </div>
  );
}
