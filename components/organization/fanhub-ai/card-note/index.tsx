import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

interface CardNoteProps {
  children: ReactNode;
}

// An amber note at the foot of a card: what to know before trusting or confirming it.
export default function CardNote({ children }: CardNoteProps) {
  return (
    <p className="flex items-start gap-2 rounded-[6px] bg-[#3d2a12] px-3 py-2 text-xs text-[#ffc999]">
      <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
