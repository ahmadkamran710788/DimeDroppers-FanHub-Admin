"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import Loader from "@/components/common/loader";
import type { RowAction } from "@/components/common/row-actions-menu";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import EventSelect from "@/components/organization/event-select";
import PostCard, { postViewOf } from "@/components/organization/recognition/post-card";
import { badgeLabelOf } from "@/components/organization/recognition/recognition-api";
import { useRecognitions } from "@/components/organization/recognition/use-recognitions";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSelectedEvent } from "@/context/selected-event";
import { routes } from "@/utils/routes";
import { isPlayerRecognition, type Recognition, type RecognitionStatus } from "@/utils/types/recognition";

const STATUS_OPTIONS: { label: string; value: RecognitionStatus | "" }[] = [
  { label: "All statuses", value: "" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Draft", value: "DRAFT" },
];

// The 18px icons of Figma's post menu (14.1b).
const menuIcon = (name: string) => <Image src={`/icons/menu/${name}.svg`} alt="" width={18} height={18} className="size-[18px]" />;

// The words the search matches: names, badge, giver, text, and a donor's campaign or a sponsor's package.
const searchTextOf = (r: Recognition, orgName?: string) => {
  const view = postViewOf(r, orgName);
  return [view.name, badgeLabelOf(r.awardBadge), view.giver, view.details, r.description, r.sponsorPackage?.eventName]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
};

// Recognition posts (Figma 14.1): every recognition (players, donors and sponsors, GET /fanhub/org/recognitions)
// as a card, newest first, three to a row. A player card's ⋮ menu edits, publishes / unpublishes or deletes it; a
// donor or sponsor card (made by the backend) can only be deleted. The search narrows the loaded list here (the
// API has no search).
export default function RecognitionPosts() {
  const router = useRouter();
  const [status, setStatus] = useState<RecognitionStatus | "">("");
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<Recognition | null>(null);
  const { org } = useAuth();
  const isTournament = orgKindOf(org) === "tournament";
  // A tournament lists one event's recognitions: the one in the shared event picker.
  const { event, setEvent } = useSelectedEvent();
  const { recognitions, loading, failed, reload, setStatus: setRecognitionStatus, remove } = useRecognitions(
    status,
    isTournament ? event?.id : undefined
  );

  const q = query.trim().toLowerCase();
  const shown = recognitions.filter((r) => !q || searchTextOf(r, org?.name).includes(q));

  const actionsOf = (r: Recognition): RowAction[] => {
    const del: RowAction = { label: "Delete Recognition", variant: "destructive", icon: menuIcon("trash"), onSelect: () => setDeleting(r) };
    // Made by the backend from a donation or a sponsor package: it can only be deleted.
    if (!isPlayerRecognition(r)) return [del];
    return [
      { label: "Edit Recognition", icon: menuIcon("edit"), onSelect: () => router.push(routes.ui.editRecognition(r.id)) },
      r.status === "DRAFT"
        ? { label: "Publish", icon: menuIcon("eye"), onSelect: () => void setRecognitionStatus(r, "PUBLISHED") }
        : { label: "Unpublish", icon: menuIcon("archive"), onSelect: () => void setRecognitionStatus(r, "DRAFT") },
      del,
    ];
  };

  return (
    <div className="flex flex-col gap-10 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <SearchInput
          placeholder="Search recognitions"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search recognitions"
          className="flex-1 min-w-0"
        />
        {isTournament && (
          <EventSelect
            value={event?.id ?? ""}
            onChange={(id, name) => setEvent(id ? { id, name } : null)}
            allowAll={false}
            selectedName={event?.name}
          />
        )}
        <Select
          variant="glass"
          label="Status"
          name="recognition-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as RecognitionStatus | "")}
          options={STATUS_OPTIONS}
          className="shrink-0"
        />
      </div>

      {loading ? (
        <Loader className="m-10" />
      ) : failed ? (
        <div className="py-16 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-white/50">Couldn&apos;t load the recognitions.</p>
          <Button variant="glass" label="Try again" onClick={reload} className="px-6" />
        </div>
      ) : shown.length === 0 ? (
        <p className="py-16 text-center text-sm text-white/50">
          {recognitions.length || status ? "No recognitions match these filters." : "No recognitions yet. Add one to celebrate a player."}
        </p>
      ) : (
        <div className="flex flex-col gap-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {shown.map((r, i) => (
              <PostCard key={r.id} recognition={r} tone={i % 2 ? "green" : "blue"} orgName={org?.name} actions={actionsOf(r)} />
            ))}
          </div>
          <p className="text-xs leading-[19px] text-[#ffffff99]">{`Showing ${shown.length} of ${recognitions.length} recognitions`}</p>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete Recognition"
        message={
          deleting && !isPlayerRecognition(deleting)
            ? `The thank-you to ${postViewOf(deleting).name} will be removed from the Recognition Wall. It won't be made again for the same ${deleting.category === "DONOR" ? "donation" : "sponsor package"}.`
            : `${deleting?.player.name || "This player"}'s recognition will be removed from the Recognition Wall.`
        }
        confirmLabel="Delete"
        busyLabel="Deleting…"
        destructive
        onConfirm={() => (deleting ? remove(deleting) : Promise.resolve(false))}
      />
    </div>
  );
}
