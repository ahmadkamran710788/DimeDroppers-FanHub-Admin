import type { ReactNode } from "react";

// Figma's Team detail tables (688px at 1440): the person column takes what is left (232px on Players, 288px on
// Staff / Parents / Followers), 16px in from the left; Actions is 64px, its button 16px from the right.
export const PERSON_COL = "flex-1 min-w-[200px] pl-4 pr-2";
export const ACTIONS_COL = "w-16 shrink-0 justify-end pl-2 pr-4";

// A body cell's text: Inter Medium 12 on a 16px line (20px for the longer Position / Role values).
export function Text({ children, tall = false }: { children: ReactNode; tall?: boolean }) {
  return <span className={`font-medium truncate ${tall ? "leading-5" : "leading-4"}`}>{children}</span>;
}
