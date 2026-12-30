import Image from "next/image";
import { cn } from "@/utils/cn";

// Converts "#0B6F81" → "rgba(11, 111, 129, <alpha>)". Falls back to black on bad input.
function hexToRgba(hex: string, alpha: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return `rgba(0, 0, 0, ${alpha})`;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

interface FanHubHeroProps {
  name: string;
  logoUrl: string | null;
  // Shown in the ring when there is no logo.
  initials: string;
  // The brand colour over the crowd photo, e.g. "#0B6F81".
  color: string;
  // The sport line under the divider; left out when there is no sport.
  sport?: { label: string; icon: string } | null;
  // The sport line's type, e.g. the Profile page's "font-normal leading-5" (Figma 9.1).
  sportClassName?: string;
}

// Figma's Fan Hub hero (the Profile / Setup Wizard preview and Team detail's "Team" card): the crowd photo under
// the brand colour, the logo ring, the name and the sport.
export default function FanHubHero({ name, logoUrl, initials, color, sport, sportClassName }: FanHubHeroProps) {
  return (
    // The crowd photo under the colour (70% at the top, solid past the bottom), and a 2px white 20% line drawn
    // inside the edge, over the photo.
    <div
      className="rounded-[12px] p-4 min-[400px]:p-6 outline-2 outline-solid -outline-offset-2 outline-[#ffffff33]"
      style={{
        backgroundImage: `linear-gradient(180deg, ${hexToRgba(color, 0.7)} 0%, ${hexToRgba(color, 1)} 112.02%), url(/images/preview-bg.png)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="flex flex-col gap-4">
        {/* The logo on 15% white glass (24px blur) with a 2px white 50% ring; the logo itself 66x69, 4.6px below the
            middle. */}
        <div className="relative size-24 shrink-0 rounded-full overflow-hidden bg-[#ffffff26] backdrop-blur-[24px] outline-2 outline-solid -outline-offset-2 outline-[#ffffff80] flex items-center justify-center">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- signed S3 link
            <img
              src={logoUrl}
              alt="Team logo"
              className="absolute left-1/2 top-1/2 w-[65.818px] h-[69.191px] -translate-x-1/2 -translate-y-1/2 mt-[4.6px] object-contain"
            />
          ) : (
            <span className="text-white text-[32px] leading-none">{initials}</span>
          )}
        </div>
        <h4 className="font-display font-extrabold text-[32px] leading-10 min-[400px]:text-[40px] min-[400px]:leading-[48px] lg:text-[56px] lg:leading-[68px] uppercase text-white w-full break-words">
          {name}
        </h4>

        {/* Figma's 0-high "Vector 7": a 2px line fading out from the middle, centred on the row. */}
        <div className="relative h-0 w-full">
          <Image src="/icons/preview-separator.svg" alt="" width={252} height={2} className="absolute inset-x-0 -top-px w-full h-[2px]" />
        </div>

        {sport && (
          <div className="flex items-center gap-2">
            <Image src={sport.icon} alt="" width={24} height={24} className="shrink-0" />
            <span className={cn("text-sm font-medium leading-[normal] text-white", sportClassName)}>{sport.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}
