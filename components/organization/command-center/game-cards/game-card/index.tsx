import Image from "next/image";
import Link from "next/link";
import ProfileAvatar from "@/components/common/profile-avatar";
import TeamAvatar from "@/components/common/team-avatar";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import { schoolInitials } from "@/utils/helper";
import { routes } from "@/utils/routes";
import type { LiveGame, LiveGameSide } from "@/utils/types/command-center";
import type { SavedSchool } from "@/utils/types/school";

const ORDINALS = ["1st", "2nd", "3rd"];
const ordinal = (n: number) => ORDINALS[n - 1] ?? `${n}th`;

// The game clock as "08:52".
const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`;

// The two lines under the Live tag: the clock and the period ("08:52" / "4th"), or for a game played in
// sets the set ("Set 2"); the set's score isn't in the API yet, so "—" under it. "—" for a clock the
// scorekeeper never started.
function gameTime(live: LiveGame["live"]): [string, string] {
  if (live.periodFormat?.toUpperCase().includes("SET")) {
    return [live.currentPeriod != null ? `Set ${live.currentPeriod}` : "—", "—"];
  }
  return [
    live.gameClockSeconds != null ? clock(live.gameClockSeconds) : "—",
    live.currentPeriod != null ? ordinal(live.currentPeriod) : "—",
  ];
}

// Figma "Game status tag" (the mobile app's Live tag); "Final" once the scorekeeper ended the game.
function GameStatusTag({ ended }: { ended: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 py-1 rounded-[16px] text-base font-medium leading-6 text-white whitespace-nowrap",
        ended ? "px-2 bg-[#ffffff29]" : "pl-1 pr-2 bg-error"
      )}
    >
      {!ended && <Image src="/icons/icon-live-dot.svg" alt="" width={16} height={16} />}
      {ended ? "Final" : "Live"}
    </span>
  );
}

// The organisation's own side: its logo is the school's (signed links of one file differ only in their query), or its
// name is the school's.
const fileOf = (url: string) => url.split("?")[0];
const norm = (name: string) => name.trim().toLowerCase();
function isSchoolSide(side: LiveGameSide | null, school: SavedSchool | null) {
  if (!side || !school) return false;
  if (side.logoUrl && school.logoUrl && fileOf(side.logoUrl) === fileOf(school.logoUrl)) return true;
  return !!side.name && !!school.name && norm(side.name).startsWith(norm(school.name));
}

// Figma "Logo", 64px: the school's own team on white with its crest 42x44 inside, 2px below the middle; another team's
// crest filling a circle on 12% white, else its initials.
function TeamLogo({ side, school }: { side: LiveGameSide | null; school: boolean }) {
  const { savedSchool } = useSetup();
  // A team without a logo plays as the organisation (the design's own team).
  const orgLogo = school ? side?.logoUrl || savedSchool?.logoUrl : !side?.logoUrl && savedSchool?.logoUrl;
  if (orgLogo) {
    return <ProfileAvatar logoUrl={orgLogo} className="size-16" imageClassName="w-[42px] h-[44.16px] mt-1" />;
  }
  return (
    <span className="size-16 shrink-0 rounded-full overflow-hidden bg-[#ffffff1f]">
      <TeamAvatar name={side?.name ?? "TBD"} logo={side?.logoUrl} size={64} className="size-16" />
    </span>
  );
}

// One side: crest, then the name with "record · (H)" under it beside the score; the away side mirrored.
// The win-loss record isn't in the API yet, so "—".
function TeamColumn({ side, points, away }: { side: LiveGameSide | null; points: number; away?: boolean }) {
  const { savedSchool } = useSetup();
  const school = isSchoolSide(side, savedSchool);
  const fullName = side?.name ?? "TBD";
  // Figma names the school by its initials ("TLAM"), the opponent in full.
  const name = school ? schoolInitials(fullName) : fullName;
  return (
    <div className={cn("flex-1 min-w-0 flex flex-col gap-3", away ? "items-end" : "items-start")}>
      <TeamLogo side={side} school={school} />
      <div className={cn("max-w-full flex items-center gap-3", away && "flex-row-reverse")}>
        <div className={cn("min-w-0 flex flex-col gap-1", away ? "items-end" : "items-start")}>
          <span title={fullName} className="max-w-full text-base font-semibold leading-6 text-white truncate">
            {name}
          </span>
          <span className="text-xs leading-[19px] text-white/60 whitespace-nowrap">{away ? "— · (A)" : "— · (H)"}</span>
        </div>
        <span className="shrink-0 font-display font-extrabold text-[28px] leading-9 text-white uppercase">{points}</span>
      </div>
    </div>
  );
}

// Figma "Game card · Live": both teams with their scores, the Live tag with the clock and period between
// them, and the venue and team under a line. Opens the game's recap. The venue and the team's level and
// sport aren't in the API yet, so "—" for both.
export default function GameCard({ game }: { game: LiveGame }) {
  const ended = game.matchStatus === "final" || !!game.live.endedAt;
  const [time, period] = gameTime(game.live);

  return (
    <Link
      href={routes.ui.gameRecap(game.id)}
      className="min-w-0 rounded-[12px] border-2 border-white bg-[#ffffff0f] backdrop-blur-[4px] p-4 flex flex-col gap-4 transition-colors hover:bg-[#ffffff1a]"
    >
      <div className="flex items-center justify-between">
        <TeamColumn side={game.home} points={game.live.homePoints} />
        <div className="shrink-0 flex flex-col items-center gap-2">
          <GameStatusTag ended={ended} />
          <span className="text-base font-semibold leading-6 text-white whitespace-nowrap">{time}</span>
          <span className="text-xs leading-[19px] text-white/60 whitespace-nowrap">{period}</span>
        </div>
        <TeamColumn side={game.away} points={game.live.awayPoints} away />
      </div>

      <div className="pt-4 border-t border-[#ffffff1a] flex flex-col items-center gap-2">
        <div className="w-full flex items-center gap-1">
          <Image src="/icons/icon-map-pin-18.svg" alt="" width={18} height={18} className="shrink-0" />
          <span className="flex-1 min-w-0 text-xs leading-[19px] text-white/80 truncate">—</span>
        </div>
        <span className="text-xs leading-[19px] text-white/60 whitespace-nowrap">—</span>
      </div>
    </Link>
  );
}
