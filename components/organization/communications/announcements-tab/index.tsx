"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import EmptyState from "@/components/common/empty-state";
import FilterDropdown from "@/components/common/filter-dropdown";
import SearchInput from "@/components/common/search-input";
import { RULE } from "@/components/common/table-cells";
import { AUDIENCE_FILTERS, type Announcement } from "@/components/organization/communications/data";
import AnnouncementRow from "@/components/organization/communications/announcement-row";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";

// Figma's columns at the 1072px table: Announcement 592 (the one that grows), Sent to 216, Date 176, Actions 88.
const ANNOUNCEMENT_COLUMNS = "grid grid-cols-[minmax(0,1fr)_216px_176px_88px]";
// Table headers: Inter Medium 14/16, uppercase, white at 70%.
const HEAD = "py-3 px-2 text-sm font-medium leading-4 uppercase text-white/70 whitespace-nowrap";

// The backend has no announcements yet, so the list starts (and stays) empty.
const ANNOUNCEMENTS: Announcement[] = [];

// Figma 1665:16933 "Announcements card": search and the audience filter over the announcements table.
export default function AnnouncementsTab() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANNOUNCEMENTS.filter(
      (a) =>
        (!audience || a.audience === audience) &&
        (!q || a.title.toLowerCase().includes(q) || a.message.toLowerCase().includes(q))
    );
  }, [query, audience]);
  const filtered = Boolean(query.trim() || audience);

  return (
    <div className="rounded-[8px] p-4 lg:p-6 flex flex-col gap-6 bg-[#ffffff0f] isolate">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <SearchInput
          placeholder="Search announcements"
          aria-label="Search announcements"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="sm:flex-1 min-w-0"
        />
        <FilterDropdown
          variant="glass"
          label="All Audiences"
          icon={<Image src="/icons/icon-users.svg" alt="" width={24} height={24} className="size-6 shrink-0" />}
          options={AUDIENCE_FILTERS}
          value={audience}
          onChange={setAudience}
          clearable={false}
          align="right"
        />
      </div>

      <div className="overflow-x-auto" data-stack="wide">
        <div className={ANNOUNCEMENT_COLUMNS} data-table>
          <div data-head className={cn("col-span-full grid grid-cols-subgrid bg-[#ffffff14]", RULE)}>
            <span className={cn(HEAD, "pl-4")}>Announcement</span>
            <span className={HEAD}>Sent to</span>
            <span className={HEAD}>Date</span>
            <span className={cn(HEAD, "pr-6 text-right")}>Actions</span>
          </div>
          {shown.map((a) => (
            <AnnouncementRow key={a.id} announcement={a} />
          ))}
        </div>
        {shown.length === 0 && (
          <EmptyState
            size="sm"
            icon="/icons/icon-bell-redesign.svg"
            title={filtered ? "No announcements match your search" : "No announcements yet"}
            description={filtered ? "Try another word or audience." : "Announcements you send show up here."}
            action={
              !filtered && (
                <Button variant="cta" label="New Announcement" onClick={() => router.push(routes.ui.newAnnouncement)} />
              )
            }
            className="pt-10 pb-6"
          />
        )}
      </div>
    </div>
  );
}
