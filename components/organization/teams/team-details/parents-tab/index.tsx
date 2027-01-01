"use client";

import { useMemo, useState } from "react";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import type { Column } from "@/components/common/generic-table";
import RowActionsMenu, { type RowAction } from "@/components/common/row-actions-menu";
import InvitePlayerModal from "@/components/organization/teams/invite-player-modal";
import { ACTIONS_COL, PERSON_COL, Text } from "@/components/organization/teams/team-details/columns";
import ParentModal from "@/components/organization/teams/team-details/parent-modal";
import { RELATIONSHIP_LABEL } from "@/components/organization/teams/team-details/roster-options";
import PeopleList, { type PeopleFilter } from "@/components/organization/teams/team-details/people-list";
import PersonCell from "@/components/organization/teams/team-details/person-cell";
import TeamStatusPill from "@/components/organization/teams/team-details/team-status-pill";
import type { RosterParent, RosterPlayer } from "@/components/organization/teams/team-details/use-team-players";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";

type Confirm = { kind: "withdraw" | "remove"; parent: RosterParent };

// Figma's Player cell: the player's name ("Jaylen Brooks"), without the jersey number the roster puts before it.
const playerName = (p: RosterParent, players: RosterPlayer[]) => players.find((pl) => pl.id === p.playerId)?.name || p.player;

const search = (p: RosterParent) => [p.name, p.email, p.player, p.relationship ? RELATIONSHIP_LABEL[p.relationship] : ""];

const PARENT_FILTERS: PeopleFilter<RosterParent>[] = [
  { label: "Player", value: (p) => p.player },
  { label: "Status", value: (p) => p.status },
];

// Invite until the parent is on Fan Hub or has an invitation pending; a pending one can be withdrawn.
const canInvite = (p: RosterParent) => p.invitationStatus !== "ACTIVE" && p.invitationStatus !== "INVITED";
const isPending = (p: RosterParent) => p.invitationStatus === "INVITED";

interface ParentsTabProps {
  // The school team (its schoolTeamId).
  teamId: string;
  rows: RosterParent[];
  // The team's players, to choose whose parent a new one is.
  players: RosterPlayer[];
  loading: boolean;
  // Refetches the roster after a change.
  reload: () => void;
}

// Team Details → Parents: Invite Parent (adds the parent under a player and emails the invitation), and
// Invite / Withdraw Invite / Edit / Remove on each row.
export default function ParentsTab({ teamId, rows, players, loading, reload }: ParentsTabProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RosterParent | null>(null);
  const [inviting, setInviting] = useState<RosterParent | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  const runConfirm = async ({ kind, parent }: Confirm) => {
    const result = await apiCall({
      endpoint:
        kind === "withdraw"
          ? routes.api.rosterSchoolParentInvite(teamId, parent.playerId, parent.id)
          : routes.api.rosterSchoolParent(teamId, parent.playerId, parent.id),
      method: "DELETE",
      showSuccessToast: true,
      successMessage: kind === "withdraw" ? "Invitation withdrawn" : `${parent.name} removed`,
    });
    if (result.success) reload();
    return result.success;
  };

  const columns = useMemo<Column<RosterParent>[]>(() => {
    const actionsFor = (p: RosterParent): RowAction[] => [
      ...(canInvite(p)
        ? [{ label: p.invitationStatus === "NONE" ? "Invite" : "Invite Again", onSelect: () => setInviting(p) }]
        : []),
      ...(isPending(p) ? [{ label: "Withdraw Invite", onSelect: () => setConfirm({ kind: "withdraw", parent: p }) }] : []),
      {
        label: "Edit",
        onSelect: () => {
          setEditing(p);
          setFormOpen(true);
        },
      },
      { label: "Remove", variant: "destructive", onSelect: () => setConfirm({ kind: "remove", parent: p }) },
    ];
    return [
      // Figma 3.5b at its 1072px table: Parent takes what is left (336), Player 216, Phone 192, Status 168, Actions 160.
      { header: "Parent", cls: PERSON_COL, cell: (p) => <PersonCell name={p.name} subtitle={p.email} size="lg" avatarUrl={p.avatarUrl} /> },
      { header: "Player", cls: "w-[216px] shrink-0", cell: (p) => <Text>{playerName(p, players)}</Text> },
      { header: "Phone", cls: "w-[192px] shrink-0", cell: (p) => <Text>{p.phone || "—"}</Text> },
      { header: "Status", cls: "w-[168px] shrink-0", cell: (p) => <TeamStatusPill label={p.status} /> },
      {
        header: "Actions",
        cls: `${ACTIONS_COL} w-[160px]`,
        cell: (p) => <RowActionsMenu items={actionsFor(p)} ariaLabel={`Actions for ${p.name}`} />,
      },
    ];
  }, [players]);

  const confirmParent = confirm?.parent;

  return (
    <>
      <PeopleList
        rows={rows}
        loading={loading}
        columns={columns}
        getKey={(p) => p.id}
        searchFields={search}
        noun="parents"
        filters={PARENT_FILTERS}
        action={
          <Button
            variant="cta"
            label="Invite Parent"
            // Figma's Primary Button hugs its label (24px each side; 145px wide), so the search takes the rest of the row.
            className="min-w-[145px] max-sm:min-w-0 max-sm:grow max-sm:px-3 whitespace-nowrap"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          />
        }
      />

      {/* Mounted per open so an edit starts from the parent it was opened for. */}
      {formOpen && (
        <ParentModal onClose={() => setFormOpen(false)} teamId={teamId} players={players} parent={editing} onSaved={reload} />
      )}
      {inviting && (
        <InvitePlayerModal
          onClose={() => setInviting(null)}
          name={inviting.name}
          endpoint={routes.api.rosterSchoolParentInvite(teamId, inviting.playerId, inviting.id)}
          defaultEmail={inviting.email}
          onSent={reload}
        />
      )}

      <ConfirmModal
        isOpen={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.kind === "withdraw" ? "Withdraw Invitation" : "Remove Parent"}
        message={
          confirm?.kind === "withdraw"
            ? `${confirmParent?.name} will no longer be able to accept the invitation. You can invite them again later.`
            : confirmParent?.invitationStatus === "ACTIVE"
              ? `${confirmParent.name} will be removed from ${confirmParent.player}'s parents and lose parent access to this team in the Fan Hub app.`
              : `${confirmParent?.name} will be removed from ${confirmParent?.player}'s parents${
                  confirmParent && isPending(confirmParent) ? " and their pending invitation withdrawn" : ""
                }.`
        }
        confirmLabel={confirm?.kind === "withdraw" ? "Withdraw" : "Remove"}
        busyLabel={confirm?.kind === "withdraw" ? "Withdrawing…" : "Removing…"}
        destructive
        onConfirm={() => (confirm ? runConfirm(confirm) : Promise.resolve(false))}
      />
    </>
  );
}
