import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

// Field labels in the Add Recognition cards: white Inter Medium 16/24 (Figma 14.3).
export const WIZARD_LABEL = "text-white leading-6";

interface WizardCardProps {
  title: string;
  // The 16px line under the title (step 1's "Pick who the recognition is for…"), 8px below it.
  description?: string;
  children: ReactNode;
  // The gap under the title: 24px under a title with a description, 16px under a section title (Figma).
  className?: string;
}

// A card of the Add Recognition wizard (Figma 14.3): 6% white, 8px corners, 24px padding, the 28/36 display title.
// `isolate`, not Figma's backdrop blur, which made scrolling stutter.
export default function WizardCard({ title, description, children, className }: WizardCardProps) {
  return (
    <section className={cn("rounded-[8px] bg-[#ffffff0f] p-6 flex flex-col isolate text-white", description ? "gap-6" : "gap-4", className)}>
      {description ? (
        <div className="flex flex-col gap-2">
          <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase">{title}</h3>
          <p className="text-base leading-6 opacity-70">{description}</p>
        </div>
      ) : (
        <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase">{title}</h3>
      )}
      {children}
    </section>
  );
}
