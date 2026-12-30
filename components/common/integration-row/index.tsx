import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface IntegrationRowProps {
  // Logo image, or initials (e.g. "AR") when there's none.
  logo: ReactNode;
  name: string;
  description: string;
  // E.g. <Button variant="ghost" label="Connect" />.
  action?: ReactNode;
  className?: string;
}

// Figma "Connector" row (Import schedule → Connect other platforms): a round logo, name and description,
// and an action on the right, in a thin-bordered box.
export default function IntegrationRow({ logo, name, description, action, className }: IntegrationRowProps) {
  return (
    <div className={cn("rounded-[8px] border border-white/10 p-4 flex max-sm:flex-wrap items-center gap-4", className)}>
      <div className="size-12 shrink-0 rounded-full overflow-hidden bg-white/10 flex items-center justify-center text-base font-semibold leading-6 text-white">
        {logo}
      </div>
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span className="text-base font-semibold leading-6 text-white sm:truncate">{name}</span>
        <span className="text-xs leading-[19px] text-white/60 sm:truncate">{description}</span>
      </div>
      {action && <div className="shrink-0 max-sm:w-full max-sm:*:w-full">{action}</div>}
    </div>
  );
}
