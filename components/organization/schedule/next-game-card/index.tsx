"use client";

import FanGameCard from "@/components/organization/schedule/fan-game-card";
import { venueTime } from "@/components/organization/schedule/game-date";
import { withCourt } from "@/components/organization/schedule/game-venue";
import { schoolCardSide } from "@/components/organization/schedule/school-card-name";
import SideCard from "@/components/organization/schedule/side-card";
import { sportRowIcon } from "@/components/organization/teams/sport-icons";
import { useSetup } from "@/context/setup";
import type { ScheduleItem } from "@/utils/types/schedule";

// "JAN 11": the venue date, as Figma's Next Game card writes it.
function nextGameDate(start: string): string {
  const d = new Date(start);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).toUpperCase();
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
        left={{ ...schoolCardSide(savedSchool), logoUrl: savedSchool?.logoUrl, tag: home ? "H" : away ? "A" : null }}
        // The opponent's own logo fills its circle (Figma); one without a logo shows its initials there.
        right={{
          name: game.opponent || game.title || "TBD",
          logoUrl: game.opponentLogoUrl,
          tag: home ? "A" : away ? "H" : null,
          fill: true,
        }}
        dateLabel={nextGameDate(game.start)}
        timeLabel={venueTime(game)}
        venue={withCourt(game.location, game.court) || null}
        sportIcon={game.sports ? sportRowIcon(game.sports) : undefined}
      />
    </SideCard>
  );
}
