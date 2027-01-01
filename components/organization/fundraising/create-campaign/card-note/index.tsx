import type { ReactNode } from "react";

// The muted 16/24 line under a section card's title (Figma 15.4c "Team photo", 15.4d add-ons): 70% white, 8px under
// the title. SectionCard's own description is full white and 24px from the children, so this one is the card's first
// child pulled 16px up.
export default function CardNote({ children }: { children: ReactNode }) {
  return <p className="-mt-4 text-base leading-6 text-white/70">{children}</p>;
}
