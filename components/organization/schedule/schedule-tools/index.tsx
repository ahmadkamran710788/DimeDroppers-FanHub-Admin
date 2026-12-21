"use client";

import Image from "next/image";
import { useState } from "react";
import Button from "@/components/common/button";
import SideCard from "@/components/organization/schedule/side-card";
import { cn } from "@/utils/cn";

const TOOLS = [
  { icon: "/icons/icon-plus-circle.svg", label: "Add Game", description: "Manually add a single game" },
  { icon: "/icons/icon-calendar-event.svg", label: "Add Event", description: "Add a non-game event" },
  { icon: "/icons/icon-layers.svg", label: "Bulk Add Games", description: "Add multiple games at once" },
  { icon: "/icons/icon-copy.svg", label: "Duplicate Game", description: "Copy an existing game" },
  { icon: "/icons/icon-cloud-download.svg", label: "Export Schedule", description: "Download as CSV or PDF" },
  { icon: "/icons/icon-print.svg", label: "Print Schedule", description: "Print your schedule" },
] as const;

// Figma "Schedule tools" (Schedule 2.1): a collapsible list of shortcuts, each a 24px icon beside its name and a
// faded one-line description. Only Add Game has a screen so far.
export default function ScheduleTools({ onAddGame }: { onAddGame: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <SideCard>
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display font-extrabold text-[28px] leading-[normal] uppercase text-white whitespace-nowrap">
          Schedule tools
        </h3>
        <Button
          variant="text"
          size="icon"
          aria-label={open ? "Hide schedule tools" : "Show schedule tools"}
          aria-expanded={open}
          icon={
            <Image
              src="/icons/icon-chevron-down-white.svg"
              alt=""
              width={24}
              height={24}
              className={cn("size-6 transition-transform", !open && "rotate-180")}
            />
          }
          onClick={() => setOpen((v) => !v)}
          className="size-6"
        />
      </div>
      {open &&
        TOOLS.map(({ icon, label, description }) => (
          // A clickable row (icon + two lines of text), not an action button.
          <button
            key={label}
            type="button"
            onClick={label === "Add Game" ? onAddGame : undefined}
            className="self-start flex items-start gap-2 text-left text-white hover:opacity-80 transition-opacity"
          >
            <Image src={icon} alt="" width={24} height={24} className="size-6 shrink-0" />
            <span className="flex flex-col gap-2 whitespace-nowrap">
              <span className="text-base font-semibold leading-6">{label}</span>
              <span className="text-sm leading-5 opacity-40">{description}</span>
            </span>
          </button>
        ))}
    </SideCard>
  );
}
