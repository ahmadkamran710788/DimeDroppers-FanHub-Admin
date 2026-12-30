"use client";

import { useCallback, useEffect, useState } from "react";
import type { StaffMember } from "@/components/organization/teams/data";
import { INVITATION_LABEL, type InvitationStatus } from "@/components/organization/teams/team-details/invitation-status";
import {
  ROLE_TITLE,
  type StaffAccess,
  type StaffEntryRole,
} from "@/components/organization/teams/team-details/staff-roles";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";

// One entry of GET /fanhub/org/roster/staff.
interface StaffEntry {
  id: string;
  firstName: string;
  lastName: string | null;
  role: StaffEntryRole;
  title: string | null;
  // Missing from servers before staff roles and access (29 Dec 2026).
  canEditRoster?: boolean;
  canScoreGames?: boolean;
  email: string | null;
  phone: string | null;
  onStaff: boolean;
  invitationStatus: InvitationStatus;
  invitation: { isExpired: boolean } | null;
  // Their Fan Hub account once they've joined; avatarUrl is its profile picture.
  fan?: { avatarUrl: string | null } | null;
}

// A staff row plus what the row actions need from the API entry.
export interface TeamStaffMember extends StaffMember {
  firstName: string;
  lastName: string;
  roleValue: StaffEntryRole;
  // What they may do from the app; null on a server that doesn't send it yet.
  access: StaffAccess | null;
  invitationStatus: InvitationStatus;
  // A pending invitation past its 7 days; it can be sent again.
  invitationExpired: boolean;
  // Their Fan Hub profile picture.
  avatarUrl: string | null;
}

const toMember = (s: StaffEntry): TeamStaffMember => {
  const invitationExpired = s.invitationStatus === "INVITED" && !!s.invitation?.isExpired;
  return {
    id: s.id,
    name: [s.firstName, s.lastName].filter(Boolean).join(" "),
    firstName: s.firstName,
    lastName: s.lastName ?? "",
    role: s.title ?? ROLE_TITLE[s.role] ?? "Staff",
    email: s.email ?? "",
    phone: s.phone ?? "",
    status: invitationExpired ? "Expired" : (INVITATION_LABEL[s.invitationStatus] ?? s.invitationStatus),
    roleValue: s.role,
    access:
      typeof s.canEditRoster === "boolean" && typeof s.canScoreGames === "boolean"
        ? { canEditRoster: s.canEditRoster, canScoreGames: s.canScoreGames }
        : null,
    invitationStatus: s.invitationStatus,
    invitationExpired,
    avatarUrl: s.fan?.avatarUrl || null,
  };
};

// A team's staff list from the roster API; `reload` refetches it after a change.
export function useTeamStaff(schoolTeamId: string) {
  const [staff, setStaff] = useState<TeamStaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiCall<{ data: StaffEntry[] }>({
      endpoint: routes.api.rosterStaff,
      method: "GET",
      data: { schoolTeamId },
    }).then((result) => {
      if (cancelled) return;
      const entries = result.success ? (result.data?.data ?? []) : [];
      setStaff(entries.filter((s) => s.onStaff).map(toMember));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [schoolTeamId, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { staff, loading, reload };
}
