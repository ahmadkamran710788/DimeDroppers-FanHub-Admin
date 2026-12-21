import GameMatchup, { type GameMatchupSide } from "@/components/common/game-matchup";
import type { MediaGame, MediaTeam } from "@/components/organization/media/data";
import { useLiveSides } from "@/components/organization/media/use-live-sides";
import { monthShort, timeOfDay } from "@/components/organization/media/format";
import { sportRowIcon } from "@/components/organization/teams/sport-icons";
import { cn } from "@/utils/cn";

interface GameCardProps {
  game: MediaGame;
  selected: boolean;
  onSelect: () => void;
}

// Figma names the school by its initials ("Twin Lakes Academy Middle School" → "TLAM"), the opponent in full.
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[a-z0-9]/i.test(w) && !/^school$/i.test(w))
    .map((w) => w[0].toUpperCase())
    .join("") || name;

const sideOf = (team: MediaTeam, tag: "H" | "A", school = false): GameMatchupSide => ({
  name: school ? initialsOf(team.shortName) : team.shortName,
  title: team.name,
  logoUrl: team.logo,
  tag,
});

// One game in the Media list (Figma "Game card · Upcoming"): the school on the left and the opponent on the right,
// each with (H)/(A), the sport icon, the date chip and the start time (a played game's score in its place).
export default function GameCard({ game: listed, selected, onSelect }: GameCardProps) {
  // A game's score comes from its scorekeeping when the list has none: the selected card shares the Game Thread
  // tab's read, the others make one small read each.
  const game = useLiveSides(listed, selected);
  const home = sideOf(game.home, "H", game.schoolSide === "home");
  const away = sideOf(game.away, "A", game.schoolSide === "away");
  // A school game puts the school first; a tournament game is home then away.
  const [left, right] = game.schoolSide === "away" ? [away, home] : [home, away];
  const hasScore = game.homeScore !== undefined && game.awayScore !== undefined;
  const score = game.schoolSide === "away" ? `${game.awayScore} - ${game.homeScore}` : `${game.homeScore} - ${game.awayScore}`;
  const date = `${monthShort(game.start)} ${new Date(game.start).getDate()}`;

  return (
    // A clickable card (selects the game), not an action button.
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "w-full shrink-0 text-left overflow-hidden transition-colors",
        // Figma: the open game is 114px with a 2px white stroke drawn inside its 16px padding; the others are 112px,
        // 12px top and bottom.
        selected
          ? "h-[114px] p-[14px] rounded-[12px] border-2 border-white bg-[#ffffff0f]"
          : "px-4 py-3 rounded-[8px] bg-[#ffffff08] hover:bg-[#ffffff0f]"
      )}
    >
      <GameMatchup
        variant="list"
        left={left}
        right={right}
        dateLabel={game.status === "live" ? "Live" : date}
        timeLabel={hasScore ? score : timeOfDay(game.start)}
        sportIcon={game.sport ? sportRowIcon(game.sport) : undefined}
      />
    </button>
  );
}
