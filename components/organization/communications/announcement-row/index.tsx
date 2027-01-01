"use client";

import toast from "react-hot-toast";
import RowActionsMenu from "@/components/common/row-actions-menu";
import { BODY, RULE, TITLE } from "@/components/common/table-cells";
import type { Announcement } from "@/components/organization/communications/data";
import { cn } from "@/utils/cn";

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// One announcement (Figma 1665:16933 rows, 79px): title over a one-line preview, who it went to, the date over the
// time, and the row menu. Below 800px of room the row becomes a card (globals.css data-stack).
export default function AnnouncementRow({ announcement: a }: { announcement: Announcement }) {
  return (
    <div data-row className={cn("col-span-full grid grid-cols-subgrid items-center bg-[#ffffff0a]", RULE)}>
      <span data-main className="min-w-0 pl-4 pr-2 py-4 flex flex-col gap-1">
        <span className={cn(TITLE, "truncate")}>{a.title}</span>
        <span className="truncate text-sm leading-[19px] text-white/60">{a.message}</span>
      </span>
      <span data-label="Sent to" className={cn(BODY, "min-w-0 px-2 py-4 truncate")}>
        {a.sentTo}
      </span>
      <span data-label="Date" className="px-2 py-4 flex flex-col gap-1 whitespace-nowrap">
        <span className={BODY}>{dateLabel(a.sentAt)}</span>
        <span className="text-sm leading-[19px] text-white/60">{timeLabel(a.sentAt)}</span>
      </span>
      <span data-menu className="pl-2 pr-6 py-4 flex justify-end">
        <RowActionsMenu
          ariaLabel={`Actions for ${a.title}`}
          items={[{ label: "Delete", variant: "destructive", onSelect: () => toast("Deleting announcements is coming soon.") }]}
        />
      </span>
    </div>
  );
}
