// Staff roles and access (FANHUB_STAFF_ROLES_ACCESS_ADMIN, 29 Dec 2026).

// The roles the staff API takes. OTHER is only answered (an imported title such as "Statistician"), never sent.
export type StaffRole = "HEAD_COACH" | "ASSISTANT_COACH" | "SCOREKEEPER" | "VIDEOGRAPHER";
export type StaffEntryRole = StaffRole | "OTHER";

export interface StaffAccess {
  canEditRoster: boolean;
  canScoreGames: boolean;
}
export type AccessKey = keyof StaffAccess;

export const ROLE_TITLE: Record<StaffEntryRole, string> = {
  HEAD_COACH: "Head Coach",
  ASSISTANT_COACH: "Assistant Coach",
  SCOREKEEPER: "Scorekeeper",
  VIDEOGRAPHER: "Videographer",
  OTHER: "Staff",
};

export const STAFF_ROLES: StaffRole[] = ["HEAD_COACH", "ASSISTANT_COACH", "SCOREKEEPER", "VIDEOGRAPHER"];

export const STAFF_ROLE_OPTIONS = STAFF_ROLES.map((value) => ({ label: ROLE_TITLE[value], value }));

// What each role gets when the organisation leaves a switch alone. The server applies the same defaults.
export const ROLE_ACCESS: Record<StaffEntryRole, StaffAccess> = {
  HEAD_COACH: { canEditRoster: true, canScoreGames: true },
  ASSISTANT_COACH: { canEditRoster: true, canScoreGames: true },
  SCOREKEEPER: { canEditRoster: false, canScoreGames: true },
  VIDEOGRAPHER: { canEditRoster: false, canScoreGames: false },
  OTHER: { canEditRoster: true, canScoreGames: true },
};

export const ACCESS_SWITCHES: { key: AccessKey; label: string }[] = [
  { key: "canEditRoster", label: "Can edit roster" },
  { key: "canScoreGames", label: "Can score games" },
];

export const isStaffRole = (value: string): value is StaffRole => (STAFF_ROLES as string[]).includes(value);

// Only the switches the organisation changed are sent; the rest follow the role on the server.
export type AccessOverrides = Partial<StaffAccess>;

// The access a form shows: what was switched, else what the role gives.
export const accessFor = (role: string, overrides: AccessOverrides, base?: StaffAccess): StaffAccess => {
  const defaults = base ?? (isStaffRole(role) ? ROLE_ACCESS[role] : { canEditRoster: false, canScoreGames: false });
  return {
    canEditRoster: overrides.canEditRoster ?? defaults.canEditRoster,
    canScoreGames: overrides.canScoreGames ?? defaults.canScoreGames,
  };
};

// The Remove Staff dialog's message (Staff tab and Edit staff member).
export function removeStaffMessage(m: { name: string; invitationStatus: string; invitationExpired: boolean }) {
  if (m.invitationStatus === "ACTIVE") {
    return `${m.name} will be removed from the staff and lose their access to this team in the Fan Hub app.`;
  }
  const pending = m.invitationStatus === "INVITED" && !m.invitationExpired;
  return `${m.name} will be removed from the staff${pending ? " and their pending invitation withdrawn" : ""}.`;
}

// The Access column: "Roster & scoring", "Roster", "Scoring" or "View only"; null when the server sends no access.
export function accessLabel(access: StaffAccess | null) {
  if (!access) return null;
  const { canEditRoster, canScoreGames } = access;
  if (canEditRoster && canScoreGames) return "Roster & scoring";
  if (canEditRoster) return "Roster";
  if (canScoreGames) return "Scoring";
  return "View only";
}
