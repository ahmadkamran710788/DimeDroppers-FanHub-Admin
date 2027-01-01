"use client";

import { useSelectedEvent } from "@/context/selected-event";
import PageHeading from "@/components/common/page-heading";
import StatCard from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import { commandStats } from "@/components/organization/command-center/command-stats";
import EventSelect from "@/components/organization/event-select";
import EventHero from "@/components/organization/command-center/event-hero";
import GameCards from "@/components/organization/command-center/game-cards";
import ReadinessCard from "@/components/organization/command-center/readiness-card";
import { useCommandCenterOverview } from "@/components/organization/command-center/use-command-center-overview";
import { orgKindOf, useAuth, type OrgKind } from "@/context/auth";

// The line under the welcome, by the signed-in organisation's type (/me organizationType).
const HEADING: Record<OrgKind | "unknown", { description: string }> = {
  tournament: {
    description:
      "Operate the tournament from one real-time view: games, venues, streams, fans, sponsor obligations, ticketing and revenue.",
  },
  school: {
    description:
      "Run game day from one real-time view: games, streams, fans, sponsors, ticketing and revenue.",
  },
  unknown: {
    description:
      "One real-time view of your games, streams, fans, sponsors, ticketing and revenue.",
  },
};

// Command Center: one real-time view of live games, requests and fans, all from the command-center
// API (overview for the hero, stat cards and Event Readiness; live-games for the strip).
export default function CommandCenterPage() {
  const { org } = useAuth();
  const kind = orgKindOf(org);
  const heading = HEADING[kind ?? "unknown"];
  // "Welcome back, Jason": the contact's first name from the profile, else a plain "Welcome back".
  // Right after sign-in only id/name/email/phone are known, so it waits for the full profile.
  const contact = org && "contactName" in org ? org.contactName : null;
  const firstName = contact?.trim().split(/\s+/)[0];
  // The tournament event picked on the right of the title (the newest at first), shared with every
  // other page's event picker.
  const { event, setEvent, noEvents } = useSelectedEvent();
  const eventId = kind === "tournament" ? (event?.id ?? "") : "";
  // The stat cards, readiness, hero and live games follow the picked event; a tournament (or an org
  // not known yet) waits for it rather than loading the whole organisation first.
  const waiting = kind !== "school" && !eventId && !noEvents;
  const { overview, loading, reload } = useCommandCenterOverview(eventId, !waiting);

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        description={heading.description}
        descriptionClassName="mt-2 text-[#c9c9d1]"
        actions={
          kind === "tournament" && (
            // A long event name leaves room for the title beside it.
            <div className="shrink-0 max-w-full sm:max-w-[60%]">
              <EventSelect
                value={eventId}
                onChange={(id, name) => setEvent(id ? { id, name } : null)}
                allowAll={false}
                selectedName={event?.name}
              />
            </div>
          )
        }
      />

      {/* Figma: the status card fills the row beside the 445px Event readiness, both as tall as the taller. */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_445px] gap-6 lg:gap-10">
        <EventHero overview={overview} loading={loading} onRetry={reload} />
        <ReadinessCard
          readiness={overview?.readiness ?? null}
          loading={loading}
        />
      </div>

      {/* Five tiles a row from 1440px (90rem, so it sorts after lg), fewer below so their captions fit. */}
      <StatGrid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-[90rem]:grid-cols-5 gap-6 lg:gap-10">
        {commandStats(overview).map((stat) => (
          <StatCard key={stat.label} {...stat} relaxed />
        ))}
      </StatGrid>

      {!waiting && <GameCards eventId={eventId} isSchool={kind === "school"} />}
    </div>
  );
}
