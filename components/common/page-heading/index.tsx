import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface PageHeadingProps {
  title: string;
  description?: ReactNode;
  // Shown beside the title on wider screens (e.g. a "Create" button), under it on phones.
  actions?: ReactNode;
  className?: string;
  // Extra classes for the description, e.g. the Command Center's "mt-2 text-[#c9c9d1]" or Edit game's 26px line
  // height.
  descriptionClassName?: string;
}

// A page's big uppercase title with its one-line description (Fundraising, Sponsor AI Agent, …).
export default function PageHeading({ title, description, actions, className, descriptionClassName }: PageHeadingProps) {
  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-6", className)}>
      <div className="flex flex-col text-white">
        <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none">
          {title}
        </h2>
        {description && <p className={cn("text-base leading-6 max-w-[720px]", descriptionClassName)}>{description}</p>}
      </div>
      {actions}
    </div>
  );
}
