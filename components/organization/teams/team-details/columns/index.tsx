import type { ReactNode } from "react";

// Figma's Team detail tables (1072px at 1440, the tabs card across the page): the person column takes what is
// left, 16px in from the left; Actions is right-aligned, its button 16px from the right (each tab sets its width).
export const PERSON_COL = "flex-1 min-w-[200px] pl-4 pr-2";
export const ACTIONS_COL = "shrink-0 justify-end pl-2 pr-4";

// A body cell's text: Inter Regular 14/20.
export function Text({ children }: { children: ReactNode }) {
  return <span className="min-w-0 text-sm leading-5 truncate @max-[980px]:whitespace-normal @max-[980px]:wrap-break-word">{children}</span>;
}
