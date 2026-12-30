import Link from "next/link";
import GameMatchup from "@/components/common/game-matchup";
import { venueDateParts, venueTime } from "@/components/organization/schedule/game-date";
import { schoolCardSide } from "@/components/organization/schedule/school-card-name";
import { sportRowIcon } from "@/components/organization/teams/sport-icons";
import { useSetup } from "@/context/setup";
import { routes } from "@/utils/routes";
import type { ScheduleItem } from "@/utils/types/schedule";

// Figma "Game card · Upcoming" on the School Dashboard (the Media list's card): the school on the left and the
// opponent on the right with (H)/(A), the sport icon, the date chip and the venue's start time, on a 3% fill.
// Opens the game's edit page.
export default function UpcomingCard({ game }: { game: ScheduleItem }) {
  const { savedSchool } = useSetup();
  const home = game.homeAway === "home";
  const away = game.homeAway === "away";
  const { day, month } = venueDateParts(game);
  return (
    <Link
      href={routes.ui.editGame(game.id)}
      className="min-w-0 min-h-28 px-2 sm:px-4 py-3 rounded-[8px] bg-[#ffffff08] overflow-hidden flex items-center transition-colors hover:bg-[#ffffff0f]"
    >
      <div className="flex-1 min-w-0">
        <GameMatchup
          variant="list"
          large
          left={{ ...schoolCardSide(savedSchool), logoUrl: savedSchool?.logoUrl, tag: home ? "H" : away ? "A" : null }}
          // The opponent's own logo fills its circle; one without a logo shows its initials.
          right={{ name: game.opponent || game.title || "TBD", logoUrl: game.opponentLogoUrl, tag: home ? "A" : away ? "H" : null }}
          dateLabel={`${month} ${day}`}
          timeLabel={venueTime(game)}
          sportIcon={game.sports ? sportRowIcon(game.sports) : undefined}
        />
      </div>
    </Link>
  );
}
