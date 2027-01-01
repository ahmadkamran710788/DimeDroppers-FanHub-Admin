"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import type { Column } from "@/components/common/generic-table";
import RowActionsMenu, { type RowAction } from "@/components/common/row-actions-menu";
import { ACTIONS_COL, PERSON_COL, Text } from "@/components/organization/teams/team-details/columns";
import PeopleList, { type PeopleFilter } from "@/components/organization/teams/team-details/people-list";
import PersonCell from "@/components/organization/teams/team-details/person-cell";
import { accessLabel, removeStaffMessage } from "@/components/organization/teams/team-details/staff-roles";
import TeamStatusPill from "@/components/organization/teams/team-details/team-status-pill";
import type { TeamStaffMember } from "@/components/organization/teams/team-details/use-team-staff";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";

type Confirm = { kind: "withdraw" | "remove"; member: TeamStaffMember };

const staffSearch = (s: TeamStaffMember) => [s.name, s.email, s.role];

const STAFF_FILTERS: PeopleFilter<TeamStaffMember>[] = [
  { label: "Role", value: (s) => s.role },
  { label: "Status", value: (s) => s.status },
];

// Inviting is allowed until the first invitation, and again after a decline, a withdrawal
// or the 7-day expiry. A pending (unexpired) invitation can be withdrawn instead.
const canInvite = (s: TeamStaffMember) => s.invitationStatus !== "ACTIVE" && (s.invitationStatus !== "INVITED" || s.invitationExpired);
const isPending = (s: TeamStaffMember) => s.invitationStatus === "INVITED" && !s.invitationExpired;

interface StaffTabProps {
  teamId: string;
  staff: TeamStaffMember[];
  loading: boolean;
  // Refetches the staff list after a change.
  reload: () => void;
}

// The Staff tab: the team's staff with Invite / Withdraw / Edit / Remove on each row.
export default function StaffTab({ teamId, staff, loading, reload }: StaffTabProps) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  // Edit staff member is a full page, like Add staff member.
  const openForm = (member: TeamStaffMember) => router.push(routes.ui.editTeamStaff(teamId, member.id));

  // apiCall toasts failures (e.g. 409 already invited) itself.
  const invite = async (s: TeamStaffMember) => {
    if (!s.email) {
      toast.error("Add an email address to this staff member before inviting them");
      openForm(s);
      return;
    }
    const result = await apiCall({
      endpoint: routes.api.rosterStaffInvite(s.id),
      method: "POST",
      showSuccessToast: true,
      successMessage: `Invitation sent to ${s.email}`,
    });
    if (result.success) reload();
  };

  const runConfirm = async ({ kind, member }: Confirm) => {
    const result = await apiCall({
      endpoint: kind === "withdraw" ? routes.api.rosterStaffInvite(member.id) : routes.api.rosterStaffMember(member.id),
      method: "DELETE",
      showSuccessToast: true,
      successMessage: kind === "withdraw" ? "Invitation withdrawn" : `${member.name} removed from staff`,
    });
    if (result.success) reload();
    return result.success;
  };

  const columns = useMemo<Column<TeamStaffMember>[]>(() => {
    const actionsFor = (s: TeamStaffMember): RowAction[] => [
      ...(canInvite(s)
        ? [{ label: s.invitationStatus === "NONE" ? "Invite" : "Resend Invite", onSelect: () => void invite(s) }]
        : []),
      ...(isPending(s) ? [{ label: "Withdraw Invite", onSelect: () => setConfirm({ kind: "withdraw", member: s }) }] : []),
      { label: "Edit", onSelect: () => openForm(s) },
      { label: "Remove", variant: "destructive", onSelect: () => setConfirm({ kind: "remove", member: s }) },
    ];
    return [
      // Figma 3.5: Staff member, Role (152), Access (88), Status (96), Actions (64). Access is what the two
      // switches allow; "—" on a server that doesn't send them yet.
      { header: "Staff member", cls: PERSON_COL, cell: (s) => <PersonCell name={s.name} subtitle={s.email} size="lg" avatarUrl={s.avatarUrl} /> },
      { header: "Phone", cls: "w-[176px] shrink-0", cell: (s) => <Text>{s.phone || "—"}</Text> },
      { header: "Role", cls: "w-[184px] shrink-0", cell: (s) => <Text>{s.role}</Text> },
      { header: "Access", cls: "w-[128px] shrink-0", cell: (s) => <Text>{accessLabel(s.access) ?? "—"}</Text> },
      { header: "Status", cls: "w-[120px] shrink-0", cell: (s) => <TeamStatusPill label={s.status} /> },
      {
        header: "Actions",
        cls: `${ACTIONS_COL} w-[164px]`,
        cell: (s) => <RowActionsMenu items={actionsFor(s)} ariaLabel={`Actions for ${s.name}`} />,
      },
    ];
    // invite/openForm only close over stable setters and props that `reload` covers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload, teamId]);

  const confirmMember = confirm?.member;

  return (
    <>
      <PeopleList
        rows={staff}
        loading={loading}
        columns={columns}
        getKey={(s) => s.id}
        searchFields={staffSearch}
        noun="staff"
        filters={STAFF_FILTERS}
        action={
          <Button
            variant="cta"
            label="Add Staff"
            // Figma's Primary Button hugs its label (24px each side; 121px wide), so the search takes the rest of the row.
            className="min-w-[121px] max-sm:min-w-0 max-sm:grow max-sm:px-3 whitespace-nowrap"
            onClick={() => router.push(routes.ui.addTeamStaff(teamId))}
          />
        }
      />

      <ConfirmModal
        isOpen={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.kind === "withdraw" ? "Withdraw Invitation" : "Remove Staff"}
        message={
          confirm?.kind === "withdraw"
            ? `${confirmMember?.name} will no longer be able to accept the invitation. You can invite them again later.`
            : confirmMember
              ? removeStaffMessage(confirmMember)
              : ""
        }
        confirmLabel={confirm?.kind === "withdraw" ? "Withdraw" : "Remove"}
        busyLabel={confirm?.kind === "withdraw" ? "Withdrawing…" : "Removing…"}
        destructive
        onConfirm={() => (confirm ? runConfirm(confirm) : Promise.resolve(false))}
      />
    </>
  );
}
