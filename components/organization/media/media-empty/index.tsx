import EmptyState from "@/components/common/empty-state";
import { cn } from "@/utils/cn";

interface MediaEmptyProps {
  title: string;
  description: string;
  // Extra classes for the description, e.g. the recap's 14/20 "text-sm leading-5 w-[522px]".
  descriptionClassName?: string;
  className?: string;
}

// What a Media tab shows while it has nothing (Figma "Empty state"): the video icon in its 56px circle, the title and
// a line, centred in the space left under the tab's menus.
export default function MediaEmpty({ title, description, descriptionClassName, className }: MediaEmptyProps) {
  return (
    <div className={cn("flex-1 min-h-[280px] flex items-center justify-center", className)}>
      <EmptyState
        size="sm"
        icon="/icons/icon-video-24.svg"
        iconSize={24}
        title={title}
        description={description}
        descriptionClassName={descriptionClassName}
      />
    </div>
  );
}
