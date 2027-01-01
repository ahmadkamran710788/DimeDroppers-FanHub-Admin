import Image from "next/image";
import Link from "next/link";
import ProfileAvatar from "@/components/common/profile-avatar";
import TeamAvatar from "@/components/common/team-avatar";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import { schoolInitials } from "@/utils/helper";
import { routes } from "@/utils/routes";
import type { LiveGame, LiveGameOwnTeam, LiveGameSide, LiveGameVenue } from "@/utils/types/command-center";
import { isSchoolSide } from "@/components/organization/command-center/school-side";
import { withCourt } from "@/components/organization/schedule/game-venue";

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

// Figma "Logo", 64px: the school's own team on white with its crest 42x44 inside, 2px below the middle; another team's
// crest filling a circle on 12% white, else its initials.
function TeamLogo({ side, school }: { side: LiveGameSide | null; school: boolean }) {
  const { savedSchool } = useSetup();
  // Only the school's own side falls back to the organisation's logo; an opponent without one shows its initials.
  const orgLogo = school && (side?.logoUrl || savedSchool?.logoUrl);
  if (orgLogo) {
    return <ProfileAvatar logoUrl={orgLogo} className="size-16" imageClassName="w-[42px] h-[44.16px] mt-1" />;
  }
  return (
    <span className="size-16 shrink-0 rounded-full overflow-hidden bg-[#ffffff1f]">
      <TeamAvatar name={side?.name ?? "TBD"} logo={side?.logoUrl} size={64} className="size-16" />
    </span>
  );
}

// One side: crest, then the name over (H) / (A), beside the score; the away side mirrored. On phones, too narrow
// for that, the score goes under the crest and the name under it, on as many lines as it needs. Figma puts the team's
// record before it ("8-2 · (H)"), which the live-games API doesn't send yet.
function TeamColumn({ side, points, away }: { side: LiveGameSide | null; points: number; away?: boolean }) {
  const { savedSchool } = useSetup();
  const school = isSchoolSide(side, savedSchool);
  const fullName = side?.name ?? "TBD";
  // Figma names the school by its initials ("TLAM"), the opponent in full.
  const name = school ? schoolInitials(fullName) : fullName;
  return (
    <div className={cn("flex-1 min-w-0 flex flex-col gap-3", away ? "items-end" : "items-start")}>
      <TeamLogo side={side} school={school} />
      <div className={cn(
          "max-w-full flex items-center gap-1",
          away ? "flex-row-reverse max-[480px]:items-end" : "max-[480px]:items-start",
          "max-[480px]:flex-col-reverse max-[480px]:gap-1"
        )}>
        <div className={cn("min-w-0 max-w-full flex flex-col gap-1", away && "items-end text-right")}>
          <span title={fullName} className="max-w-full text-base font-semibold leading-6 text-white truncate max-[480px]:text-sm max-md:whitespace-normal max-md:wrap-break-word max-md:hyphens-auto">
            {name}
          </span>
          <span className="text-sm leading-[19px] text-white/60 whitespace-nowrap">{away ? "(A)" : "(H)"}</span>
        </div>
        <span className="shrink-0 font-display font-extrabold text-[28px] leading-9 text-white uppercase">{points}</span>
      </div>
    </div>
  );
}

// "Twin Lakes Academy Middle School (Main Gym)": the venue with its court, when the API sends one.
const venueLabel = (venue?: LiveGameVenue | null) => (venue ? withCourt(venue.name, venue.court) : "");

// "Boys Freshman · Basketball": the organisation's team, as much of it as the API has.
const teamLabel = (team?: LiveGameOwnTeam | null) =>
  team ? [[team.gender, team.level].filter(Boolean).join(" "), team.sport].filter(Boolean).join(" · ") : "";

// Figma "Game card · Live": both teams with their scores, the Live tag with the clock and period between
// them, and the venue and team under a line, in a 2px ring fading from
// white 50% to 15% (drawn over the fill, so it is part of the 18px padding). Opens the game's recap. Venue reads
// "Twin Lakes Academy Middle School (Main Gym)" and the team "Boys Freshman · Basketball"; "—" when the API has neither.
export default function GameCard({ game }: { game: LiveGame }) {
  const ended = game.matchStatus === "final" || !!game.live.endedAt;
  const [time, period] = gameTime(game.live);
  const venue = venueLabel(game.venue);
  const teamLine = teamLabel(game.team);

  return (
    <Link
      href={routes.ui.gameRecap(game.id)}
      className="@container min-w-0 rounded-[12px] bg-[#ffffff0f] isolate p-[18px] flex flex-col gap-4 transition-colors hover:bg-[#ffffff1a] gradient-ring [--ring-image:linear-gradient(98.91deg,#ffffff80_0%,#ffffff26_91.17%)]"
    >
      <div className="flex items-center max-[480px]:items-start justify-between">
        <TeamColumn side={game.home} points={game.live.homePoints} />
        <div className="shrink-0 max-[480px]:pt-4 flex flex-col items-center gap-2">
          <GameStatusTag ended={ended} />
          <span className="text-base font-semibold leading-6 text-white whitespace-nowrap">{time}</span>
          <span className="text-sm leading-[19px] text-white/60 whitespace-nowrap">{period}</span>
        </div>
        <TeamColumn side={game.away} points={game.live.awayPoints} away />
      </div>

      <div className="pt-4 border-t border-[#ffffff1a] flex flex-col items-center gap-2">
        {/* Hugs a short venue so it sits centred, as in Figma; a long one truncates. */}
        <div className="max-w-full flex items-center gap-1">
          <Image src="/icons/icon-map-pin-18.svg" alt="" width={18} height={18} className="shrink-0" />
          <span className="min-w-0 text-sm leading-[19px] text-white/80 truncate" title={venue}>
            {venue || "—"}
          </span>
        </div>
        <span className="max-w-full text-sm leading-[19px] text-white/60 truncate">{teamLine || "—"}</span>
      </div>
    </Link>
  );
}
