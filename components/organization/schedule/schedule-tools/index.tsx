"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import Button from "@/components/common/button";
import RowActionsMenu from "@/components/common/row-actions-menu";
import SideCard from "@/components/organization/schedule/side-card";
import { cn } from "@/utils/cn";

type ToolLabel = "Add Game" | "Add Event" | "Bulk Add Games" | "Duplicate Game" | "Export Schedule" | "Print Schedule";

const TOOLS: { icon: string; label: ToolLabel; description: string }[] = [
  { icon: "/icons/icon-plus-circle.svg", label: "Add Game", description: "Manually add a single game" },
  { icon: "/icons/icon-calendar-event.svg", label: "Add Event", description: "Add a non-game event" },
  { icon: "/icons/icon-layers.svg", label: "Bulk Add Games", description: "Add multiple games at once" },
  { icon: "/icons/icon-copy.svg", label: "Duplicate Game", description: "Copy an existing game" },
  { icon: "/icons/icon-cloud-download.svg", label: "Export Schedule", description: "Download as CSV or PDF" },
  { icon: "/icons/icon-print.svg", label: "Print Schedule", description: "Print your schedule" },
];

const ROW = "self-start flex items-start gap-2 text-left text-white hover:opacity-80 transition-opacity";

// Icon, name and the faded description, as Figma draws each tool.
function ToolContent({ icon, label, description }: (typeof TOOLS)[number]) {
  return (
    <>
      <Image src={icon} alt="" width={24} height={24} className="size-6 shrink-0" />
      <span className="flex flex-col gap-2 whitespace-nowrap">
        <span className="text-base font-semibold leading-6">{label}</span>
        <span className="text-sm leading-5 opacity-40">{description}</span>
      </span>
    </>
  );
}

interface ScheduleToolsProps {
  onAddGame: () => void;
  // Opens Import schedule (upload a file or connect a calendar).
  onBulkAdd: () => void;
  onExportCsv: () => void;
  // The print dialog, where "Save as PDF" makes the file.
  onExportPdf: () => void;
  onPrint: () => void;
  // While the games are read for an export or print.
  busy?: boolean;
}

// Figma "Schedule tools" (Schedule 2.1): a collapsible list of shortcuts, each a 24px icon beside its name and a
// faded one-line description. Add Event and Duplicate Game have no screen yet.
export default function ScheduleTools({ onAddGame, onBulkAdd, onExportCsv, onExportPdf, onPrint, busy }: ScheduleToolsProps) {
  const [open, setOpen] = useState(true);
  const actions: Partial<Record<ToolLabel, () => void>> = {
    "Add Game": onAddGame,
    "Bulk Add Games": onBulkAdd,
    "Print Schedule": onPrint,
  };

  const renderTool = (tool: (typeof TOOLS)[number]): ReactNode => {
    if (tool.label === "Export Schedule") {
      return (
        <RowActionsMenu
          key={tool.label}
          ariaLabel="Export schedule"
          // The tool row itself opens the menu, so the menu button's own box is cleared.
          className={cn(ROW, "size-auto p-0 rounded-none border-0 bg-transparent shadow-none hover:bg-transparent", busy && "opacity-40 pointer-events-none")}
          trigger={<ToolContent {...tool} />}
          items={[
            { label: "Download CSV", onSelect: onExportCsv },
            { label: "Download PDF", onSelect: onExportPdf },
          ]}
        />
      );
    }
    const action = actions[tool.label];
    return (
      // A clickable row (icon + two lines of text), not an action button.
      <button
        key={tool.label}
        type="button"
        onClick={action}
        disabled={tool.label === "Print Schedule" && busy}
        className={cn(ROW, "disabled:opacity-40")}
      >
        <ToolContent {...tool} />
      </button>
    );
  };

  return (
    <SideCard>
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white whitespace-nowrap">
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
      {open && TOOLS.map(renderTool)}
    </SideCard>
  );
}
