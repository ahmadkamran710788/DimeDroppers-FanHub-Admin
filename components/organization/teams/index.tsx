"use client";

import { startTransition, useState, ViewTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import BadgeStatCard, {
  STAT_TINTS,
  type BadgeStat,
} from "@/components/common/badge-stat-card";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import PageHeading from "@/components/common/page-heading";
import StatCard, { type Stat } from "@/components/common/stat-card";
import SportModal from "@/components/organization/teams/sport-modal";
import SchoolTeams from "@/components/organization/teams/school-teams";
import EventSelect from "@/components/organization/event-select";
import { useSelectedEvent } from "@/context/selected-event";
import TournamentTeams, { type TournamentFocus } from "@/components/organization/teams/tournament-teams";
import type { TournamentTotals } from "@/utils/types/exposure-event";
import {
  useOrgTeams,
  type Department,
} from "@/components/organization/teams/use-org-teams";
import { orgKindOf, useAuth } from "@/context/auth";
import { useSetup } from "@/context/setup";
import { routes } from "@/utils/routes";

// The sport modal: a new sport, or the sport being renamed.
type SportEditing = { sport: Department | null } | null;

// Teams. A school sees its activities (sports) with their teams: add / rename an activity and edit
// a team here; a team is added on its own page. A tournament sees Events → Divisions → Teams from
// its synced events and adds nothing.
export default function TeamsPage() {
  const router = useRouter();
  const { org } = useAuth();
  const { savedSchool } = useSetup();
  const kind = orgKindOf(org);
  const isTournament = kind === "tournament";
  // Until the account loads (e.g. on a reload) it isn't known whether this is a school or a tournament,
  // so neither layout shows yet.
  const kindUnknown = !kind;
  // Tournament stat cards: organisation-wide totals from the division-teams API (TournamentTeams),
  // narrowed to the open event and then to its open division.
  const [totals, setTotals] = useState<TournamentTotals | null>(null);
  const [focus, setFocus] = useState<TournamentFocus | null>(null);
  // The tournament event picked in the header (the newest at first).
  // Shared with every page's event picker.
  const { event: pickedEvent, setEvent: setPickedEvent, noEvents } = useSelectedEvent();
  // The event the focus was last settled for: until it matches the picked event, the cards wait.
  const [focusedEventId, setFocusedEventId] = useState<string | null>(null);
  // In a transition, so the cards that leave or move animate (the ViewTransitions below).
  // Stable, since TournamentTeams refetches when it changes.
  const changeFocus = useCallback(
    (next: TournamentFocus | null, loadedEventId?: string) =>
      startTransition(() => {
        setFocus(next);
        if (loadedEventId !== undefined) setFocusedEventId(loadedEventId);
      }),
    []
  );
  // While the picked event loads, its first division opens with it, so the cards already show that
  // layout (one Teams card) instead of the all-events cards that would vanish a moment later.
  const focusLoading = !noEvents && (!pickedEvent || focusedEventId !== pickedEvent.id);
  const { departments, teams, loading, reload } = useOrgTeams();
  const [sportEditing, setSportEditing] = useState<SportEditing>(null);
  const count = loading ? "—" : teams.length;

  // Roster and staff totals need counts the teams endpoint doesn't return yet.
  const fmt = (n: number) => n.toLocaleString("en-US");
  const total = (key: keyof TournamentTotals) => (totals ? fmt(totals[key]) : "—");
  const divisionsCard = (value: string, caption: string): BadgeStat => ({
    label: "Divisions",
    value,
    caption,
    tint: STAT_TINTS.green,
  });
  const teamsCard = (value: string, caption: string): BadgeStat => ({
    label: "Teams",
    value,
    caption,
    tint: STAT_TINTS.purple,
  });
  // An open event leaves its Divisions and Teams; an open division leaves just its Teams.
  const tournamentStats: BadgeStat[] = focusLoading
    ? [teamsCard("—", "In this division")]
    : focus?.division
    ? [teamsCard(fmt(focus.division.teamCount), "In this division")]
    : focus
      ? [
          divisionsCard(fmt(focus.event.divisionCount), "In this event"),
          teamsCard(fmt(focus.event.teamCount), "In this event"),
        ]
      : [
          {
            label: "Events",
            value: total("events"),
            caption: "Synced events",
            tint: STAT_TINTS.blue,
          },
          divisionsCard(total("divisions"), "Across all events"),
          teamsCard(total("teams"), "Across all events"),
          {
            label: "Games",
            value: total("games"),
            caption: "Across all events",
            tint: STAT_TINTS.brown,
          },
        ];
  // Figma 3.1's stat tiles. Every team counts as active until the API returns a team status; athlete and staff
  // totals need counts the teams endpoint doesn't return yet.
  const schoolStats: Stat[] = [
    {
      label: "Total Teams",
      value: String(count),
      caption: loading ? "—" : `Across ${departments.length} ${departments.length === 1 ? "activity" : "activities"}`,
    },
    { label: "Active Teams", value: String(count), caption: savedSchool?.season || "—" },
    { label: "Total Athletes", value: "—", caption: "Rostered players" },
    { label: "Coaches & Staff", value: "—", caption: "Across all teams" },
  ];

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Teams"
        description={
          isTournament
            ? "Browse your events' divisions and the teams playing in them."
            : "Manage your teams, rosters, staff, and team information."
        }
        descriptionClassName="leading-[26px]"
        // The two buttons need the room: beside the title from 1024px, under it on narrower screens.
        className="sm:flex-col sm:items-start lg:flex-row lg:items-center"
        actions={
          // A tournament's teams come from its events: it picks one here and adds nothing.
          isTournament ? (
            <EventSelect
              value={pickedEvent?.id ?? ""}
              onChange={(id, name) => setPickedEvent(id ? { id, name } : null)}
              allowAll={false}
              selectedName={pickedEvent?.name}
            />
          ) : !kindUnknown ? (
            // Figma: a 25% glass "Add Activity" (24px in) and the 177px gradient "Add Team", 16px apart.
            <div className="flex flex-wrap gap-4 shrink-0">
              <Button variant="glass" label="Add Activity" className="px-6 backdrop-blur-none" onClick={() => setSportEditing({ sport: null })} />
              <Button variant="cta" label="Add Team" className="w-[177px]" onClick={() => router.push(routes.ui.addTeam)} />
            </div>
          ) : undefined
        }
      />

      {/* Stat cards. When the tournament focus changes, cards that leave fade out and the rest slide
          into place (the stat-card view-transition classes in globals.css). */}
      {isTournament ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4 lg:gap-10">
          {tournamentStats.map((stat) => (
            <ViewTransition key={stat.label} enter="stat-card-enter" exit="stat-card-exit" update="stat-card-move">
              <BadgeStatCard {...stat} />
            </ViewTransition>
          ))}
        </div>
      ) : (
        !kindUnknown && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-10">
            {schoolStats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>
        )
      )}

      {/* Sports and their teams. Figma's school card: 6% white glass with a 24px blur. */}
      <div
        className={
          isTournament || kindUnknown
            ? "rounded-[8px] p-6 flex flex-col gap-6 isolate bg-surface-07"
            : "rounded-[8px] p-6 flex flex-col gap-6 isolate bg-[#ffffff0f] backdrop-blur-[24px]"
        }
      >
        {kindUnknown ? (
          <Loader className="m-10" />
        ) : isTournament ? (
          <TournamentTeams key={pickedEvent?.id ?? "none"} eventId={pickedEvent?.id ?? ""} onTotals={setTotals} focus={focus} onFocus={changeFocus} />
        ) : (
          <SchoolTeams
            departments={departments}
            loading={loading}
            onRenameSport={(sport) => setSportEditing({ sport })}
            onEditTeam={(team) => router.push(routes.ui.editTeam(team.id))}
          />
        )}
      </div>

      {sportEditing && (
        <SportModal
          sport={sportEditing.sport}
          onClose={() => setSportEditing(null)}
          onSaved={reload}
        />
      )}
    </div>
  );
}
