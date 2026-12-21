import Image from "next/image";
import { CircleAlert } from "lucide-react";
import ProgressBar from "@/components/common/progress-bar";
import { cn } from "@/utils/cn";
import type { CommandCenterOverview } from "@/utils/types/command-center";

interface ReadinessCardProps {
  readiness: CommandCenterOverview["readiness"] | null;
  loading: boolean;
}

const CARD = "rounded-[16px] border border-[#ffffff14] bg-[#ffffff0a] p-6 flex flex-col gap-4 isolate";

// A request queue: a green tick when nothing waits, else the count in red ("2 pending scorekeeper requests").
const queue = (count: number, what: string) => ({
  done: count === 0,
  label: count === 0 ? `${what[0].toUpperCase()}${what.slice(1)} requests` : `${count} pending ${what} request${count === 1 ? "" : "s"}`,
});

// Figma "Event readiness": the score (games in the next 7 days with an official scorekeeper) on a bar,
// what it is based on, and the checks behind it.
export default function ReadinessCard({ readiness, loading }: ReadinessCardProps) {
  const title = <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">Event readiness</h3>;

  if (loading) {
    return (
      <section className={CARD} aria-label="Loading event readiness">
        {title}
        <div className="flex flex-col gap-4 animate-pulse">
          <span className="h-[52px] w-full rounded-lg bg-white/10" />
          <span className="h-5 w-1/2 rounded-lg bg-white/10" />
          <span className="h-[213px] w-full rounded-[12px] bg-white/10" />
        </div>
      </section>
    );
  }

  if (!readiness) {
    return (
      <section className={CARD}>
        {title}
        <p className="text-sm leading-5 text-[#c9c9d1]">Readiness isn&apos;t available right now.</p>
      </section>
    );
  }

  const checks = [
    queue(readiness.pendingScorekeeperRequests, "scorekeeper"),
    queue(readiness.pendingVideographerRequests, "videographer"),
    queue(readiness.pendingMessageRequests, "message"),
  ];

  return (
    <section className={CARD}>
      {title}
      <div className="flex items-center gap-4">
        <span className="font-display font-extrabold text-[48px] leading-[52px] text-white whitespace-nowrap">{`${readiness.percent}%`}</span>
        <ProgressBar
          percent={readiness.percent}
          ariaLabel="Event readiness"
          className="flex-1 min-w-0 rounded-[99px] bg-white/10"
          // The fill as Figma draws it on the 290x8 track.
          barClassName="rounded-[99px] bg-[linear-gradient(182.13deg,#ff34bf_12.48%,#638bfe_100.02%)]"
        />
      </div>
      <p className="text-sm leading-5 text-[#c9c9d1]">
        {readiness.upcomingGames === 0
          ? "No games in the next 7 days"
          : `${readiness.upcomingGamesWithScorekeeper} of ${readiness.upcomingGames} games in the next 7 days have a scorekeeper`}
      </p>
      <ul className="flex flex-col">
        {checks.map((check) => (
          <li
            key={check.label}
            className="flex items-center gap-4 p-4 bg-[#ffffff08] border border-[#ffffff12] not-first:border-t-0 first:rounded-t-[12px]"
          >
            {check.done ? (
              <Image src="/icons/icon-check-success-20.svg" alt="" width={20} height={20} className="shrink-0" />
            ) : (
              <CircleAlert className="size-5 shrink-0 text-error" strokeWidth={2} aria-hidden />
            )}
            <span className={cn("flex-1 min-w-0 text-base font-semibold leading-[normal]", check.done ? "text-white" : "text-error")}>
              {check.label}
            </span>
          </li>
        ))}
        <li className="flex items-center gap-4 p-4 bg-[#ffffff08] border border-t-0 border-[#ffffff12] rounded-b-[12px]">
          <Image src="/icons/icon-heart-pink.svg" alt="" width={20} height={20} className="shrink-0" />
          <span className="flex-1 min-w-0 text-base font-semibold leading-[normal] text-white">
            {`${readiness.activeDonations.toLocaleString("en-US")} Active donation${readiness.activeDonations === 1 ? "" : "s"}`}
          </span>
        </li>
      </ul>
    </section>
  );
}
