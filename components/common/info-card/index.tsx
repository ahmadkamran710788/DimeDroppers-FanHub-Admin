import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface InfoCardProps {
  // E.g. "What Happens Next?" / "Tip".
  title: string;
  children: ReactNode;
  // "info": Edit game's "What happens next" (info icon). "tip": Import schedule's "Tip" (gradient bulb, a
  // touch lighter card).
  variant?: "info" | "tip";
  className?: string;
}

const ICON = { info: "/icons/icon-info.svg", tip: "/icons/icon-bulb.svg" };

// Figma side-column note card: a 24px icon beside a bold 24px title and 16px body text.
export default function InfoCard({ title, children, variant = "info", className }: InfoCardProps) {
  return (
    <div
      className={cn(
        "rounded-[8px] p-6 flex items-start gap-2 isolate",
        variant === "tip" ? "bg-white/[0.08]" : "bg-white/[0.06]",
        className
      )}
    >
      <Image src={ICON[variant]} alt="" width={24} height={24} className="size-6 shrink-0" />
      <div className="flex-1 min-w-0 flex flex-col gap-2 text-white leading-6">
        <h3 className="text-2xl font-bold leading-6">{title}</h3>
        <div className="text-base">{children}</div>
      </div>
    </div>
  );
}
