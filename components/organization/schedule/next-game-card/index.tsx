"use client";

import FanGameCard from "@/components/organization/schedule/fan-game-card";
import { venueTime } from "@/components/organization/schedule/game-date";
import SideCard from "@/components/organization/schedule/side-card";
import { useSetup } from "@/context/setup";
import type { ScheduleItem } from "@/utils/types/schedule";

// "JUNE 30": the venue date, as the fan app's card writes it.
function nextGameDate(start: string): string {
  const d = new Date(start);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" }).toUpperCase();
}

// Figma "Next Game" (Schedule 2.1): the school's next game on the same card fans see in the app — (H)/(A) beside
// the crests, the date chip, the venue's start time and the venue.
export default function NextGameCard({ game }: { game: ScheduleItem | null }) {
  const { savedSchool } = useSetup();
  if (!game) return null;
  const home = game.homeAway === "home";
  const away = game.homeAway === "away";
  return (
    <SideCard title="Next Game">
      <FanGameCard
        left={{ name: savedSchool?.name || "My Team", logoUrl: savedSchool?.logoUrl, tag: home ? "H" : away ? "A" : null }}
        // An opponent without its own logo shows the organisation's.
        right={{
          name: game.opponent || game.title || "TBD",
          logoUrl: game.opponentLogoUrl || savedSchool?.logoUrl,
          tag: home ? "A" : away ? "H" : null,
        }}
        dateLabel={nextGameDate(game.start)}
        timeLabel={venueTime(game)}
        venue={game.location}
      />
    </SideCard>
  );
}
