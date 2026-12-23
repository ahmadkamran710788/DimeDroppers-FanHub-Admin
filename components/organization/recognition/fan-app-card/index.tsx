"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import AwardBadge from "@/components/organization/recognition/award-badge";
import { initialsOf } from "@/components/organization/recognition/post-card";
import { cn } from "@/utils/cn";

// The recognition cards as the fan app draws them (Figma 14.3b / 14.3c), at the app's own size (350px wide) and
// scaled down with CSS zoom: Figma's previews are the phone card × 0.757062 (12.113px for its 16px text).
export const FAN_APP_SCALE = 0.757062;

// The default card colour, #2563EB, is drawn in the app's own blue (Figma's rgba(35,143,255)).
const APP_BLUE = "#238FFF";
const accentOf = (hex: string) => (/^#2563eb$/i.test(hex) ? APP_BLUE : hex);

// The card's background: dark navy into the card colour at 70%, as Figma's "Blue Gradient".
const backgroundOf = (accent: string, angle: number) =>
  `linear-gradient(${angle}deg, rgba(14,17,55,0.7) -35.74%, color-mix(in srgb, ${accent} 70%, transparent) 72.941%)`;

// Remote (presigned) images are drawn as they are: no image host is configured for the optimizer.
const isRemote = (src: string) => src.startsWith("http");

export interface FanAppCardData {
  badge: string;
  name: string;
  // "#12 · Basketball · vs Sparks · Jan 8".
  details: string;
  // Athlete of the Month: "October 2026".
  period?: string;
  photo?: string;
  bio: string;
  giver: { name: string; role: string };
  // The card colour, #RRGGBB.
  hex: string;
  // Not picked yet (Add Recognition's preview): the name is a prompt, so its initials aren't drawn.
  pending?: { player?: boolean; giver?: boolean };
}

interface FanAppCardProps {
  template: "Game" | "Profile";
  data: FanAppCardData;
  // The card's width in the app: 350 (template previews) or 354 (Details' live preview).
  width?: number;
  // Template previews (Figma 1314:10369): both cards fill the 280px preview box, so the Profile card is as tall as
  // the Game card (370 in the app) and its shout-out takes the extra room. Off: the Details preview's 322px card.
  fill?: boolean;
  // Grows or shrinks the preview beyond Figma's size (1 = Figma's 265px card), e.g. to keep the template card's
  // proportions on wider screens.
  scale?: number;
  className?: string;
}

// The shout-out box: a fixed height that scrolls in the app; here the text is cut, with the app's fade and
// scroll bar once it runs over.
function Bio({
  text,
  height,
  fade,
  thumb,
  track,
}: {
  text: string;
  height: number;
  fade: { top: number; height: number; to: string };
  thumb: number;
  // The scroll bar's track height; the box's own height when not given.
  track?: number;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (el) setOverflows(el.scrollHeight > height + 1);
  }, [text, height]);

  return (
    <div className="relative w-full shrink-0 overflow-clip" style={{ height }}>
      <p ref={ref} className="w-[310px] text-sm leading-5 text-[#ffffffe6] break-words">
        {text}
      </p>
      {overflows && (
        <>
          <span
            aria-hidden
            className="absolute left-0 w-[322px]"
            style={{ top: fade.top, height: fade.height, backgroundImage: `linear-gradient(to bottom, transparent, ${fade.to})` }}
          />
          <span aria-hidden className="absolute left-[319px] top-0 w-[3px] rounded-[2px] bg-[#ffffff26]" style={{ height: track ?? height }} />
          <span aria-hidden className="absolute left-[319px] top-0 w-[3px] rounded-[2px] bg-[#ffffffb3]" style={{ height: thumb }} />
        </>
      )}
    </div>
  );
}

const photoInitials = (data: FanAppCardData) => (data.pending?.player ? "" : initialsOf(data.name));
const giverInitials = (data: FanAppCardData) => (data.pending?.giver ? "" : initialsOf(data.giver.name));

function GiverAvatar({ initials }: { initials: string }) {
  return (
    <span className="size-[26px] shrink-0 rounded-[13px] bg-[#ffffff26] flex items-center justify-center font-display font-black text-[11px] leading-normal text-white">
      {initials}
    </span>
  );
}

function Photo({ src, initials, className }: { src?: string; initials: string; className?: string }) {
  return src ? (
    <Image src={src} alt="" fill sizes="360px" unoptimized={isRemote(src)} className={cn("object-cover", className)} />
  ) : (
    <span className="absolute inset-0 flex items-center justify-center text-[40px] font-semibold text-white/80 bg-white/10">{initials}</span>
  );
}

// "Game" (template 5): the big photo with the badge, name and details over it, then the shout-out and the giver.
function GameCard({ data, width }: { data: FanAppCardData; width: number }) {
  const accent = accentOf(data.hex);
  return (
    <div className="rounded-[14px] overflow-clip flex flex-col text-white text-left" style={{ width, backgroundImage: backgroundOf(accent, 36.9153) }}>
      <div className="relative h-60 shrink-0 overflow-clip">
        <Photo src={data.photo} initials={photoInitials(data)} className="[object-position:50%_45%]" />
        <span aria-hidden className="absolute inset-0 bg-linear-to-b from-transparent from-55% to-[#000000f2]" />
        <div className="absolute left-4 right-4 top-[153px] flex flex-col gap-1 min-w-0">
          <AwardBadge label={data.badge} />
          <p className="text-base font-semibold leading-6 truncate">{data.name}</p>
          <p className="text-xs leading-[19px] text-[#ffffffd9] truncate">{[data.details, data.period].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <div className="px-4 py-3 flex flex-col gap-2.5">
        <Bio
          text={data.bio}
          height={70}
          thumb={26}
          fade={{ top: 39.39, height: 30.61, to: accent === APP_BLUE ? "#154f9080" : `color-mix(in srgb, color-mix(in srgb, ${accent} 50%, #0e1137) 50%, transparent)` }}
        />
        <div className="flex items-center gap-2">
          <GiverAvatar initials={giverInitials(data)} />
          <div className="flex-1 min-w-0 flex items-start justify-between gap-2 text-xs leading-[19px] whitespace-nowrap">
            <span className="truncate">{data.giver.name}</span>
            <span className="shrink-0 text-[#ffffff99]">{data.giver.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// "Profile" (template 6): the framed photo beside the badge, month, name and details, then the shout-out and
// the giver.
function ProfileCard({ data, width, fill }: { data: FanAppCardData; width: number; fill: boolean }) {
  const accent = accentOf(data.hex);
  return (
    <div
      className={cn("rounded-[14px] overflow-clip p-4 flex flex-col gap-3 text-white text-left", fill ? "h-[370px]" : "h-[322px]")}
      style={{ width, backgroundImage: backgroundOf(accent, 33.1759) }}
    >
      <div className="flex items-center gap-3">
        <span className="relative w-[88px] h-[110px] shrink-0 rounded-[10px] overflow-clip border-[3px]" style={{ borderColor: accent }}>
          <Photo src={data.photo} initials={photoInitials(data)} />
        </span>
        <div className="flex-1 min-w-0 flex flex-col gap-1 whitespace-nowrap">
          <span className="self-start px-2 py-[3px] rounded-full bg-[#ffffff1f] flex items-center gap-1 leading-normal">
            <span aria-hidden className="text-[11px]">
              🎉
            </span>
            <span className="text-xs font-bold">{data.badge}</span>
          </span>
          {data.period && <p className="text-xs leading-[19px] text-[#ffffffb3]">{data.period}</p>}
          <p className="text-base font-semibold leading-6 truncate">{data.name}</p>
          <p className="text-xs leading-[19px] text-[#ffffffb3] truncate">{data.details}</p>
        </div>
      </div>
      <span aria-hidden className="h-px w-full shrink-0 bg-[#ffffff26]" />
      {/* Figma's preview: the 152px shout-out with a 61px fade from 89px down, the bar's track 96px. */}
      <Bio
        text={data.bio}
        height={fill ? 152 : 96}
        thumb={36}
        track={96}
        fade={
          fill
            ? { top: 89.4, height: 60.76, to: `color-mix(in srgb, ${accent} 90%, transparent)` }
            : { top: 68, height: 28, to: `color-mix(in srgb, ${accent} 90%, transparent)` }
        }
      />
      <div className="flex items-center gap-2">
        <GiverAvatar initials={giverInitials(data)} />
        <div className="flex-1 min-w-0 flex flex-col text-xs leading-[19px] whitespace-nowrap">
          <span className="truncate">{data.giver.name}</span>
          <span className="truncate text-[#ffffff99]">{data.giver.role}</span>
        </div>
      </div>
    </div>
  );
}

// A recognition card as fans see it, scaled to Figma's preview size.
export default function FanAppCard({ template, data, width = 350, fill = false, scale = 1, className }: FanAppCardProps) {
  return (
    <div className={cn("shrink-0", className)} style={{ zoom: FAN_APP_SCALE * scale }}>
      {template === "Game" ? <GameCard data={data} width={width} /> : <ProfileCard data={data} width={width} fill={fill} />}
    </div>
  );
}

// The sample the template step shows (Figma 14.3b).
export const SAMPLE_CARD: FanAppCardData = {
  badge: "Athlete of the Month",
  name: "Jordan Smith",
  details: "#12 · Basketball · Twin Lakes Academy",
  period: "October 2026",
  photo: "/images/recognition/sample-player.jpg",
  bio: "Jordan is an 8th grader who plays point guard for Twin Lakes. Coach’s comments: Jordan has gone above and beyond this season — he organized early-morning shooting sessions for the whole team, kept his grades on the honor roll and led us in assists every week. His leadership on and off the court sets the standard for everyone in our program.",
  giver: { name: "Coach Mike", role: "Head Coach · 2h" },
  hex: "#2563EB",
};
