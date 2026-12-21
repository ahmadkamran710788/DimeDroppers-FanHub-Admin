import Image from "next/image";
import type { IcsSourceId } from "@/components/organization/schedule/import-schedule/data";
import { cn } from "@/utils/cn";

interface PlatformLogoProps {
  id: IcsSourceId;
  className?: string;
}

// The 48px round platform logo before a calendar link (Figma 2.5b–d), each cropped as the design crops it.
export default function PlatformLogo({ id, className }: PlatformLogoProps) {
  if (id === "gamechanger") {
    // The circle, its border and the GC mark are all in the file.
    return (
      <Image
        src="/images/platforms/platform-gamechanger.svg"
        alt="GameChanger"
        width={48}
        height={48}
        className={cn("size-12 shrink-0", className)}
      />
    );
  }
  if (id === "exposure") {
    // No logo in the design: the initials, dimmed, as the Connector rows draw a platform without one.
    return (
      <span
        aria-label="Exposure Events"
        className={cn(
          "size-12 shrink-0 rounded-full bg-white/10 flex items-center justify-center text-base font-semibold leading-6 text-white",
          className
        )}
      >
        <span className="opacity-50">EX</span>
      </span>
    );
  }

  const frame = "relative size-12 shrink-0 overflow-hidden rounded-full border border-white/50";
  if (id === "teamsnap") {
    // The TeamSnap wordmark at 97px, placed so only its orange asterisk circle shows.
    return (
      <span className={cn(frame, "bg-[#00f488]", className)}>
        <Image
          src="/images/platforms/platform-teamsnap-wordmark.png"
          alt="TeamSnap"
          width={97}
          height={97}
          className="absolute left-[calc(50%-0.5px)] top-[calc(50%+14.5px)] size-[97px] max-w-none -translate-x-1/2 -translate-y-1/2 object-cover"
        />
      </span>
    );
  }
  if (id === "sportsengine") {
    return (
      <span className={cn(frame, "bg-white", className)}>
        <Image
          src="/images/platforms/platform-sportsengine.png"
          alt="SportsEngine"
          width={67}
          height={50}
          className="absolute left-[-10.75px] top-[-0.25px] h-[50.402px] w-[67.297px] max-w-none object-cover"
        />
      </span>
    );
  }
  return (
    <span className={cn(frame, "bg-[#00f488]", className)}>
      <Image
        src="/images/platforms/platform-leagueapps.png"
        alt="LeagueApps"
        width={48}
        height={48}
        className="absolute left-[calc(50%+0.38px)] top-1/2 size-12 max-w-none -translate-x-1/2 -translate-y-1/2 object-cover"
      />
    </span>
  );
}
