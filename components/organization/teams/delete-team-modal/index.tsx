"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/common/confirm-modal";
import { backendFetch } from "@/utils/api-call";
import { plural } from "@/utils/helper";
import { routes } from "@/utils/routes";

// The counts a 409 carries in data.errors[0]: what has to be cleared before the team can go.
interface DeleteBlockers {
  upcomingGames?: number;
  activeCampaigns?: number;
  openNeeds?: number;
}

const blockerText = (b: DeleteBlockers) =>
  [
    b.upcomingGames ? plural(b.upcomingGames, "upcoming or live game") : null,
    b.activeCampaigns ? plural(b.activeCampaigns, "active donation campaign") : null,
    b.openNeeds ? plural(b.openNeeds, "open need") : null,
  ]
    .filter(Boolean)
    .join(", ");

interface DeleteTeamModalProps {
  // The team to delete; null keeps the modal closed.
  team: { id: string; name: string } | null;
  onClose: () => void;
  onDeleted: () => void;
}

// Delete team (DELETE /fanhub/org/teams/:teamId, a soft delete). backendFetch, not apiCall, so a refusal shows in the
// dialog instead of a toast: 409 while the team has upcoming or live games, or an active campaign or open need, with
// the counts, so the organiser knows what to clear first. Nothing changes on a 409.
export default function DeleteTeamModal({ team, onClose, onDeleted }: DeleteTeamModalProps) {
  const [error, setError] = useState("");

  const close = () => {
    setError("");
    onClose();
  };

  const remove = async () => {
    if (!team) return false;
    setError("");
    const res = await backendFetch(routes.api.orgTeam(team.id), { method: "DELETE" }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { message?: string; data?: { errors?: DeleteBlockers[] } } | null;
    if (res?.ok) {
      toast.success("Team deleted");
      onDeleted();
      return true;
    }
    const counts = blockerText(body?.data?.errors?.[0] ?? {});
    const message = body?.message || "The team couldn't be deleted. Please try again.";
    setError(counts ? `${message} (${counts}).` : message);
    return false;
  };

  return (
    <ConfirmModal
      isOpen={!!team}
      onClose={close}
      title="Delete Team"
      message={`${team?.name ?? "This team"} will be removed from every list and screen, in the admin and the Fan Hub app. Its coaches, players and parents lose their place on it and its followers stop following it. Past games, donations and messages keep their history. This can't be undone.`}
      confirmLabel="Delete Team"
      busyLabel="Deleting…"
      onConfirm={remove}
      destructive
    >
      {error && (
        <p role="alert" className="text-sm leading-5 text-red-600">
          {error}
        </p>
      )}
    </ConfirmModal>
  );
}
