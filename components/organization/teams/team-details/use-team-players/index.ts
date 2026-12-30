"use client";

import { useCallback, useEffect, useState } from "react";
import { INVITATION_LABEL, type InvitationStatus } from "@/components/organization/teams/team-details/invitation-status";
import type { ParentRelationship } from "@/components/organization/teams/team-details/roster-options";
import apiCall from "@/utils/api-call";
import { routes } from "@/utils/routes";

// The Fan Hub account linked to a roster entry.
interface FanAccount {
  avatarUrl: string | null;
}

// One parent of a player in GET /fanhub/org/roster/players.
interface ParentEntry {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  // Mother / Father / Guardian / Other; null when not set (or on a server without backend item 3.9).
  relationship?: ParentRelationship | null;
  // Their Fan Hub account once they've joined; avatarUrl is its profile picture.
  fan?: FanAccount | null;
  invitationStatus: InvitationStatus;
}

// One entry of GET /fanhub/org/roster/players.
interface PlayerEntry {
  id: string;
  firstName: string;
  lastName: string | null;
  number: string | null;
  position: string | null;
  photoUrl: string | null;
  // 6 to 12, and the graduation year; null when not set (missing on a server without backend item 3.8).
  grade?: number | null;
  classOf?: number | null;
  email: string | null;
  phone: string | null;
  onRoster: boolean;
  fan?: FanAccount | null;
  invitationStatus: InvitationStatus;
  parents: ParentEntry[];
}

export interface RosterPlayer {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  photoUrl: string | null;
  // The row's picture: the player photo, else their Fan Hub profile picture.
  avatarUrl: string | null;
  number: string;
  position: string;
  grade: number | null;
  classOf: number | null;
  parentCount: number;
  status: string;
  invitationStatus: InvitationStatus;
}

export interface RosterParent {
  id: string;
  // The player this parent is under (the parent calls take it).
  playerId: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  relationship: ParentRelationship | null;
  // The player this parent belongs to, e.g. "#14 Ravi Trainer".
  player: string;
  // Their Fan Hub profile picture.
  avatarUrl: string | null;
  status: string;
  invitationStatus: InvitationStatus;
}

const fullName = (first: string, last: string | null) => [first, last].filter(Boolean).join(" ");

// A team's roster: players and their parents. `reload` reads it again (e.g. after adding a player).
export function useTeamPlayers(schoolTeamId: string) {
  const [players, setPlayers] = useState<RosterPlayer[]>([]);
  const [parents, setParents] = useState<RosterParent[]>([]);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiCall<{ data: PlayerEntry[] }>({
      endpoint: routes.api.rosterPlayers,
      method: "GET",
      data: { schoolTeamId },
    }).then((result) => {
      if (cancelled) return;
      const entries = (result.success ? (result.data?.data ?? []) : []).filter((p) => p.onRoster);
      setPlayers(
        entries.map((p) => ({
          id: p.id,
          name: fullName(p.firstName, p.lastName),
          firstName: p.firstName,
          lastName: p.lastName ?? "",
          email: p.email ?? "",
          phone: p.phone ?? "",
          photoUrl: p.photoUrl,
          avatarUrl: p.photoUrl || p.fan?.avatarUrl || null,
          number: p.number ?? "",
          position: p.position ?? "",
          grade: p.grade ?? null,
          classOf: p.classOf ?? null,
          parentCount: p.parents.length,
          status: INVITATION_LABEL[p.invitationStatus] ?? p.invitationStatus,
          invitationStatus: p.invitationStatus,
        })),
      );
      setParents(
        entries.flatMap((p) =>
          p.parents.map((parent) => ({
            id: parent.id,
            playerId: p.id,
            name: fullName(parent.firstName, parent.lastName),
            firstName: parent.firstName,
            lastName: parent.lastName ?? "",
            email: parent.email ?? "",
            phone: parent.phone ?? "",
            relationship: parent.relationship ?? null,
            player: [p.number && `#${p.number}`, fullName(p.firstName, p.lastName)].filter(Boolean).join(" "),
            avatarUrl: parent.fan?.avatarUrl || null,
            status: INVITATION_LABEL[parent.invitationStatus] ?? parent.invitationStatus,
            invitationStatus: parent.invitationStatus,
          })),
        ),
      );
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [schoolTeamId, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { players, parents, loading, reload };
}
