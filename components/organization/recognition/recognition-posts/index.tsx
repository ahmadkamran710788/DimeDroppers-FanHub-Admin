"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import FilterChipMenu from "@/components/common/filter-chip-menu";
import Loader from "@/components/common/loader";
import RowActionsMenu from "@/components/common/row-actions-menu";
import SearchInput from "@/components/common/search-input";
import StatusPill from "@/components/common/status-pill";
import EventSelect from "@/components/organization/event-select";
import { cardBackground } from "@/components/organization/recognition/add-recognition/data";
import PlayerCard from "@/components/organization/recognition/player-card";
import { badgeLabelOf, cardOf, playerTemplateOf } from "@/components/organization/recognition/recognition-api";
import ThankYouCard from "@/components/organization/recognition/thank-you-card";
import { useRecognitions, type PostsCategory } from "@/components/organization/recognition/use-recognitions";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSelectedEvent } from "@/context/selected-event";
import { routes } from "@/utils/routes";
import { isPlayerRecognition, type Recognition, type RecognitionStatus } from "@/utils/types/recognition";

const STATUS_OPTIONS: { label: string; value: RecognitionStatus | "" }[] = [
  { label: "All Status", value: "" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Draft", value: "DRAFT" },
];

const CATEGORY_OPTIONS: { label: string; value: PostsCategory | "" }[] = [
  { label: "All Types", value: "" },
  { label: "Players", value: "PLAYER" },
  { label: "Donors", value: "DONOR" },
  { label: "Sponsors", value: "SPONSOR" },
];

// Who a recognition is for: the player, the donor or the sponsor.
const subjectOf = (r: Recognition) => r.player.name || r.donor?.name || r.sponsor?.name || "";

// The words the search matches: names, badge, giver, text, and a donor's campaign or a sponsor's package.
const searchTextOf = (r: Recognition) =>
  [subjectOf(r), badgeLabelOf(r.awardBadge), r.recognizedBy.name, r.description, r.donation?.campaign.title, r.sponsorPackage?.name, r.sponsorPackage?.eventName]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

const EMPTY_TEXT: Record<PostsCategory | "", string> = {
  "": "No recognitions yet. Add one to celebrate a player.",
  PLAYER: "No player recognitions yet. Add one to celebrate a player.",
  DONOR: "No donor thank-yous yet. One appears here when a signed-in fan's donation is paid.",
  SPONSOR: "No sponsor thank-yous yet. One appears here when a sponsor's package goes active.",
};


// Recognition Posts: every recognition (GET /fanhub/org/recognitions) as its card, in rows, newest first,
// with a type filter (players, donors, sponsors). A player card's ⋮ menu edits, publishes / unpublishes or
// deletes it; a donor or sponsor card (made by the backend) can only be deleted. The search narrows the loaded
// page here (the API has no search).
export default function RecognitionPosts() {
  const router = useRouter();
  const [status, setStatus] = useState<RecognitionStatus | "">("");
  const [category, setCategory] = useState<PostsCategory | "">("");
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<Recognition | null>(null);
  const { org } = useAuth();
  const isTournament = orgKindOf(org) === "tournament";
  // A tournament lists one event's recognitions: the one in the shared event picker.
  const { event, setEvent } = useSelectedEvent();
  const { recognitions, loading, failed, reload, setStatus: setRecognitionStatus, remove } = useRecognitions(
    status,
    isTournament ? event?.id : undefined,
    category
  );

  const q = query.trim().toLowerCase();
  const shown = recognitions.filter((r) => !q || searchTextOf(r).includes(q));

  return (
    <div className="flex flex-col gap-4 min-w-0">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          variant="dark"
          placeholder="Search recognitions..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search recognitions"
          className="w-full sm:w-56"
        />
        {isTournament && (
          <EventSelect
            value={event?.id ?? ""}
            onChange={(id, name) => setEvent(id ? { id, name } : null)}
            allowAll={false}
            selectedName={event?.name}
          />
        )}
        <FilterChipMenu
          label={CATEGORY_OPTIONS.find((o) => o.value === category)?.label ?? "All Types"}
          ariaLabel="Filter by type"
          items={CATEGORY_OPTIONS.map((o) => ({ label: o.label, onSelect: () => setCategory(o.value) }))}
        />
        <FilterChipMenu
          label={STATUS_OPTIONS.find((o) => o.value === status)?.label ?? "All Status"}
          ariaLabel="Filter by status"
          items={STATUS_OPTIONS.map((o) => ({ label: o.label, onSelect: () => setStatus(o.value) }))}
        />
        <Button
          variant="cta"
          label="Add Recognition"
          icon={<Plus className="size-5" strokeWidth={2} />}
          className="h-12 ml-auto"
          onClick={() => router.push(routes.ui.addRecognition)}
        />
      </div>

      {loading ? (
        <Loader className="m-10" />
      ) : failed ? (
        <div className="py-16 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-white/50">Couldn&apos;t load the recognitions.</p>
          <Button label="Try again" onClick={reload} className="h-10 min-w-0 px-4 text-sm border border-white/15 bg-white/[0.06]" />
        </div>
      ) : shown.length === 0 ? (
        <p className="py-16 text-center text-sm text-white/50">
          {recognitions.length || status ? "No recognitions match these filters." : EMPTY_TEXT[category]}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5 items-start">
          {shown.map((r) => {
            const player = isPlayerRecognition(r) ? r : null;
            return (
              <div key={r.id} className="flex flex-col gap-2">
                <div className="relative">
                  {player ? (
                    <PlayerCard template={playerTemplateOf(player.template)} data={cardOf(player, org?.name)} gradient={cardBackground(r.hexColor ?? "")} />
                  ) : (
                    <ThankYouCard recognition={r} />
                  )}
                  <RowActionsMenu
                    ariaLabel={`Actions for ${subjectOf(r) || "this"} recognition`}
                    className="absolute top-3 right-3 size-9 bg-black/30"
                    items={
                      player
                        ? [
                            { label: "Edit Recognition", onSelect: () => router.push(routes.ui.editRecognition(r.id)) },
                            r.status === "DRAFT"
                              ? { label: "Publish", onSelect: () => void setRecognitionStatus(player, "PUBLISHED") }
                              : { label: "Unpublish", onSelect: () => void setRecognitionStatus(player, "DRAFT") },
                            { label: "Delete", variant: "destructive", onSelect: () => setDeleting(r) },
                          ]
                        : // Made by the backend from a donation or a sponsor package: it can only be deleted.
                          [{ label: "Delete", variant: "destructive", onSelect: () => setDeleting(r) }]
                    }
                  />
                </div>
                <div className="flex items-center justify-end gap-2 px-1">
                  {!player && <span className="text-xs text-white/50">{r.category === "DONOR" ? "From a donation" : "From a sponsor package"}</span>}
                  <StatusPill
                    label={r.status === "PUBLISHED" ? "Published" : "Draft"}
                    color={r.status === "PUBLISHED" ? "bg-[#1F5F3A]" : "bg-[#5C4A12]"}
                    textClassName={r.status === "PUBLISHED" ? "text-[#7BE39A]" : "text-[#F2C94C]"}
                    className="h-7 px-2.5 shrink-0"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete Recognition"
        message={
          deleting && !isPlayerRecognition(deleting)
            ? `The thank-you to ${subjectOf(deleting) || "this supporter"} will be removed from the fan wall. It won't be made again for the same ${deleting.category === "DONOR" ? "donation" : "sponsor package"}.`
            : `${deleting?.player.name || "This player"}'s recognition will be removed from the fan wall.`
        }
        confirmLabel="Delete"
        busyLabel="Deleting…"
        destructive
        onConfirm={() => (deleting ? remove(deleting) : Promise.resolve(false))}
      />
    </div>
  );
}
