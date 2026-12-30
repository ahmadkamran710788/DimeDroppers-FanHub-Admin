"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import { orgKindOf, useAuth } from "@/context/auth";
import { cn } from "@/utils/cn";
import { plural } from "@/utils/helper";
import { routes } from "@/utils/routes";
import type { CommandCenterOverview } from "@/utils/types/command-center";

// The live operations board isn't built yet.
const comingSoon = () => toast("Coming soon.");

// Figma "Game day status": a purple glow low on the left (its radial fill, stretched with the card) over the
// card's 4% white.
const CARD_BACKGROUND =
  "radial-gradient(50% 41.6667% at 20% 91.6667%, rgba(140, 64, 229, 0.28) 0%, rgba(70, 32, 115, 0.14) 50%, rgba(0, 0, 0, 0) 100%), linear-gradient(rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.04))";

// What still stands between the event and ready, from the same numbers as Event Readiness: games in the
// next 7 days without a scorekeeper, and pending scorekeeper / videographer / message requests.
const openItems = (r: CommandCenterOverview["readiness"]) =>
  Math.max(0, r.upcomingGames - r.upcomingGamesWithScorekeeper) +
  r.pendingScorekeeperRequests +
  r.pendingVideographerRequests +
  r.pendingMessageRequests;

// Figma "Status chip": red while games are live, grey when none are.
function StatusChip({ live }: { live: number }) {
  return (
    <span
      className={cn(
        "self-start inline-flex items-center gap-2 px-4 py-2 rounded-[99px] text-sm leading-5 whitespace-nowrap",
        live > 0 ? "bg-[#ff455426] text-[#ff8c99]" : "bg-[#a8a8b324] text-[#a8a8b3]"
      )}
    >
      <Image src={live > 0 ? "/icons/icon-dot-live.svg" : "/icons/icon-dot-idle.svg"} alt="" width={8} height={8} />
      {live > 0 ? `${plural(live, "game")} live now` : "No games live right now"}
    </span>
  );
}

// Headline card: is the event ready, plus shortcuts into the live tools. While the overview loads it
// shows placeholders; if it couldn't load, says so with a retry — never zeros or a "ready" it doesn't know.
export default function EventHero({
  overview,
  loading,
  onRetry,
}: {
  overview: CommandCenterOverview | null;
  loading: boolean;
  onRetry: () => void;
}) {
  const router = useRouter();
  // A tournament's Schedule page lists its events, so the button says so.
  const { org } = useAuth();
  const isTournament = orgKindOf(org) === "tournament";
  const failed = !loading && !overview;

  let body;
  if (loading) {
    body = (
      <div className="flex flex-col gap-10 animate-pulse" aria-label="Loading event status">
        <span className="h-9 w-52 rounded-full bg-white/10" />
        <div className="flex flex-col gap-2">
          <span className="h-11 w-4/5 rounded-lg bg-white/10" />
          <span className="h-6 w-3/5 rounded-lg bg-white/10" />
        </div>
      </div>
    );
  } else if (!overview) {
    body = (
      <div className="flex flex-col gap-2">
        <h3 className="font-display font-extrabold text-[32px] leading-9 lg:text-[40px] lg:leading-[44px] uppercase text-white">
          Couldn&apos;t load event status
        </h3>
        <p className="text-base leading-6 text-[#c9c9d1]">
          The live games and readiness for this event aren&apos;t available right now.
        </p>
      </div>
    );
  } else {
    const { games, teams } = overview.cards;
    const live = games.live ?? 0;
    // The picked event's name, else the organisation's.
    const name = overview.event?.name ?? overview.organisation.name;
    const open = openItems(overview.readiness);
    body = (
      <div className="flex flex-col gap-10">
        <StatusChip live={live} />
        <div className="flex flex-col gap-2">
          <h3 className="font-display font-extrabold text-[32px] leading-9 lg:text-[40px] lg:leading-[44px] uppercase text-white wrap-break-word">
            {open === 0 ? `${name} is operationally ready` : `${name} has ${plural(open, "item")} to handle`}
          </h3>
          <p className="text-base leading-6 text-[#c9c9d1]">
            {`${plural(teams.total, "team")}${teams.divisions != null ? ` across ${plural(teams.divisions, "division")}` : ""}. Monitor court status, Dime Vision streams, score feeds, sponsor activations and fan engagement without leaving the ${isTournament ? "tournament" : "school"} workspace.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <section
      className="rounded-[16px] border border-[#ffffff14] p-4 sm:p-6 flex flex-col justify-between gap-10 overflow-hidden isolate"
      style={{ backgroundImage: CARD_BACKGROUND }}
    >
      {body}
      <div className="flex flex-col gap-4">
        <Button
          variant="cta"
          label={failed ? "Try again" : "Open Live Operations Board"}
          onClick={failed ? onRetry : comingSoon}
          fullWidth
          // On the narrowest phones the label needs the button's full width to stay on one line.
          className="px-2 sm:px-6"
        />
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            variant="glass"
            label={isTournament ? "View Events" : "View Schedule"}
            onClick={() => router.push(routes.ui.schedule)}
            className="sm:flex-1 min-w-0 px-6"
          />
          <Button
            variant="glass"
            label="Sponsor Inventory"
            onClick={() => router.push(routes.ui.inventory)}
            className="sm:flex-1 min-w-0 px-6"
          />
        </div>
      </div>
    </section>
  );
}
