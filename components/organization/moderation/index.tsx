"use client";

import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import ConfirmModal from "@/components/common/confirm-modal";
import FilterDropdown from "@/components/common/filter-dropdown";
import PageHeading from "@/components/common/page-heading";
import SearchInput from "@/components/common/search-input";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import Tabs from "@/components/common/tabs";
import EventSelect from "@/components/organization/event-select";
import { PHOTO_FILTERS, STAFF_FILTERS } from "@/components/organization/moderation/data";
import PhotosTable from "@/components/organization/moderation/photos-table";
import StaffTable from "@/components/organization/moderation/staff-table";
import { useModeration, type ModeratedPhoto, type ModeratedStaff } from "@/components/organization/moderation/use-moderation";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSelectedEvent } from "@/context/selected-event";
import { plural } from "@/utils/helper";

const TABS = ["Fan Wall", "Scorekeepers", "Videographers"] as const;
type Tab = (typeof TABS)[number];

// What each tab tells the org it can and can't do.
const TAB_NOTE: Record<Tab, string> = {
  "Fan Wall":
    "You can take a photo off your wall. Only Fan Hub moderation can bring back a hidden or removed photo.",
  Scorekeepers:
    "Fans taken off your games by Fan Hub moderation don't get the role back when a ban is lifted. Find someone else for those games.",
  Videographers:
    "Before inviting a fan back into your pool, check they weren't removed by Fan Hub moderation.",
};

const matchesText = (query: string, ...values: (string | null | undefined)[]) =>
  !query || values.some((v) => v?.toLowerCase().includes(query));

// Moderation: what Fan Hub moderation (run by Dime Droppers) did on the org's side, in one place (FANHUB_MODERATION_ADMIN.md
// §8–9). Fan Wall photos waiting for the automatic check, hidden after reports or removed, and the scorekeepers and
// videographers it took out of the pools or off their game requests. The org sees the result; it doesn't moderate.
// No Figma: built on the Buy Tickets page's pattern (heading, stat tiles, a tabbed table card).
export default function ModerationPage() {
  const isTournament = orgKindOf(useAuth().org) === "tournament";
  const { event, setEvent } = useSelectedEvent();
  const m = useModeration(isTournament ? event?.id : undefined);

  const [tab, setTab] = useState<Tab>("Fan Wall");
  const [search, setSearch] = useState("");
  const [photoStatus, setPhotoStatus] = useState("");
  const [staffKind, setStaffKind] = useState("");
  const [removing, setRemoving] = useState<ModeratedPhoto | null>(null);

  const query = search.trim().toLowerCase();
  const photos = useMemo(
    () => m.photos.filter((p) => (!photoStatus || p.status === photoStatus) && matchesText(query, p.fanName, p.reason?.label)),
    [m.photos, photoStatus, query]
  );
  const staffOf = (rows: ModeratedStaff[]) =>
    rows.filter((r) => (!staffKind || r.kind === staffKind) && matchesText(query, r.fanName, r.fanEmail, r.game));

  const count = (status: ModeratedPhoto["status"]) => m.photos.filter((p) => p.status === status).length;
  const fansRemoved = m.scorekeepers.length + m.videographers.length;
  const staffLoading = m.scorekeepersLoading || m.videographersLoading;
  const stats: Stat[] = [
    { label: "Photo check", value: m.photosLoading ? "—" : String(count("PENDING")), caption: "Waiting for the automatic check" },
    { label: "Hidden photos", value: m.photosLoading ? "—" : String(count("HIDDEN")), caption: "After fan reports" },
    { label: "Removed photos", value: m.photosLoading ? "—" : String(count("REMOVED")), caption: "By Fan Hub moderation" },
    { label: "Fans removed", value: staffLoading ? "—" : String(fansRemoved), caption: "Scorekeepers and videographers" },
  ];

  const filtered = !!query || (tab === "Fan Wall" ? !!photoStatus : !!staffKind);

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Moderation"
        description="See what Fan Hub moderation hid or removed on your Fan Wall, and the scorekeepers and videographers it took off your games."
        className="lg:min-h-[94px]"
        descriptionClassName="max-w-none"
        actions={
          isTournament && (
            <EventSelect
              value={event?.id ?? ""}
              onChange={(id, name) => setEvent(id ? { id, name } : null)}
              allowAll={false}
              selectedName={event?.name}
            />
          )
        }
      />

      <StatGrid className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-10">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} tall />
        ))}
      </StatGrid>

      <section className="rounded-[8px] p-4 lg:p-6 flex flex-col gap-6 bg-[#ffffff0f] isolate">
        <Tabs
          tabs={TABS}
          active={tab}
          onChange={(t) => {
            setTab(t);
            setSearch("");
          }}
          counts={{
            ...(!m.photosLoading && { "Fan Wall": m.photos.length }),
            ...(!m.scorekeepersLoading && { Scorekeepers: m.scorekeepers.length }),
            ...(!m.videographersLoading && { Videographers: m.videographers.length }),
          }}
          size="panel"
        />

        <p className="flex items-start gap-2 text-sm leading-5 text-[#ffffffb3]">
          <Info className="size-5 shrink-0 text-white" strokeWidth={1.5} aria-hidden />
          {TAB_NOTE[tab]}
        </p>

        <div className="flex flex-col md:flex-row gap-4 md:gap-6">
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === "Fan Wall" ? "Search by fan" : "Search by fan, email or game"}
            aria-label="Search"
            className="md:flex-1 min-w-0"
          />
          {tab === "Fan Wall" ? (
            <FilterDropdown
              variant="glass"
              label="All statuses"
              options={PHOTO_FILTERS}
              value={photoStatus}
              onChange={setPhotoStatus}
              clearable={false}
              align="right"
            />
          ) : (
            <FilterDropdown
              variant="glass"
              label="All"
              options={STAFF_FILTERS}
              value={staffKind}
              onChange={setStaffKind}
              clearable={false}
              align="right"
            />
          )}
        </div>

        {tab === "Fan Wall" && (
          <PhotosTable
            photos={photos}
            loading={m.photosLoading}
            error={m.photosError}
            filtered={filtered}
            onRemove={setRemoving}
          />
        )}
        {tab === "Scorekeepers" && (
          <StaffTable
            role="Scorekeeper"
            rows={staffOf(m.scorekeepers)}
            loading={m.scorekeepersLoading}
            error={m.scorekeepersError}
            filtered={filtered}
          />
        )}
        {tab === "Videographers" && (
          <StaffTable
            role="Videographer"
            rows={staffOf(m.videographers)}
            loading={m.videographersLoading}
            error={m.videographersError}
            filtered={filtered}
          />
        )}
        {!m.photosLoading && tab === "Fan Wall" && photos.length > 0 && (
          <p className="px-2 text-xs leading-[19px] text-white">{`Showing ${plural(photos.length, "photo")}`}</p>
        )}
      </section>

      <ConfirmModal
        isOpen={!!removing}
        onClose={() => setRemoving(null)}
        title="Remove from wall?"
        message={`The photo by ${removing?.fanName ?? "this fan"} comes off your Fan Wall. Fan Hub moderation keeps its own record.`}
        confirmLabel="Remove"
        busyLabel="Removing…"
        destructive
        onConfirm={() => (removing ? m.removeFromWall(removing.id) : Promise.resolve(false))}
      />
    </div>
  );
}
