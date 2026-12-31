import Image from "next/image";
import RowActionsMenu, { type RowAction } from "@/components/common/row-actions-menu";
import AwardBadge from "@/components/organization/recognition/award-badge";
import { badgeLabelOf, cardOf, roleLabelOf } from "@/components/organization/recognition/recognition-api";
import { cn } from "@/utils/cn";
import { isPlayerRecognition, type Recognition } from "@/utils/types/recognition";

// Figma 14.1 draws the posts in two card colours, blue and green, one after the other.
export type PostTone = "blue" | "green";

const TONES: Record<PostTone, string> = {
  blue: "bg-[linear-gradient(24.4648deg,rgba(14,17,55,0.7)_-20.88%,rgba(35,143,255,0.7)_167.84%)]",
  green: "bg-[linear-gradient(24.4648deg,rgba(14,55,35,0.7)_-20.88%,rgba(35,255,120,0.7)_167.84%)]",
};

// Remote (presigned) images are drawn as they are: no image host is configured for the optimizer.
const isRemote = (src: string) => src.startsWith("http");

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

// "Dec 10", with the year when it isn't this year's.
export const shortDate = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(date.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
  });
};

// The sports season a date falls in, as Figma's "Fall 2026" (a winter runs from December into the next year).
const seasonOf = (iso: string) => {
  const date = new Date(iso);
  const month = date.getMonth();
  const year = date.getFullYear();
  if (month >= 8 && month <= 10) return `Fall ${year}`;
  if (month >= 2 && month <= 4) return `Spring ${year}`;
  if (month >= 5 && month <= 7) return `Summer ${year}`;
  return `Winter ${month === 11 ? year : year - 1}`;
};

// "Head Coach" / "HEAD_COACH" → "Head coach", as the card writes a giver's role.
const sentenceCase = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase().replace(/_/g, " ") : s);

// "October 2026" for an Athlete of the Month's "2026-10".
const periodLabel = (period: string) => {
  const [y, m] = period.split("-").map(Number);
  return y && m ? new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : period;
};

export interface PostView {
  name: string;
  photo?: string;
  // A sponsor's logo is drawn whole, not cropped like a photo.
  logo?: boolean;
  badge: string;
  details: string;
  giver: string;
  giverDetails: string;
}

// What a post card shows for a recognition: who it's for, the line under their name, and who gave it.
export function postViewOf(r: Recognition, orgName?: string): PostView {
  const badge = badgeLabelOf(r.awardBadge);
  // Donor and sponsor cards are made by the backend for the organisation (Figma: the school, "Admin").
  const automatic = { giver: orgName || "Admin", giverDetails: `Admin · ${shortDate(r.createdAt)}` };

  if (isPlayerRecognition(r)) {
    const card = cardOf(r, orgName);
    const p = card.player;
    const team = p.team || p.sport;
    const game = card.game;
    const tail = game
      ? [game.opponent && `vs ${game.opponent}`, shortDate(game.date)]
      : [r.period ? periodLabel(r.period) : p.position || p.grade];
    const role = sentenceCase(roleLabelOf(r.recognizedBy.role));
    return {
      name: p.name,
      photo: p.photo,
      badge,
      details: [p.number !== undefined && `#${p.number}`, team, ...tail].filter(Boolean).join(" · "),
      giver: r.recognizedBy.name || "Unknown",
      giverDetails: [role, shortDate(r.createdAt)].filter(Boolean).join(" · "),
    };
  }

  if (r.category === "SPONSOR") {
    const logos = r.sponsor?.logos;
    const logo = logos?.mainLogoUrl || logos?.logoUrl || r.sponsor?.logoUrl || undefined;
    const pkg = r.sponsorPackage;
    return {
      name: r.sponsor?.name || "A sponsor",
      photo: logo,
      logo: !!logo,
      badge,
      details: ["Sponsor", pkg?.name, seasonOf(pkg?.activatedAt ?? r.createdAt)].filter(Boolean).join(" · "),
      ...automatic,
    };
  }

  return {
    name: r.donor?.name || "A supporter",
    photo: r.donor?.profileUrl ?? undefined,
    badge,
    details: ["Donor", r.donation?.campaign.title, seasonOf(r.donation?.donatedAt ?? r.createdAt)].filter(Boolean).join(" · "),
    ...automatic,
  };
}

interface PostCardProps {
  recognition: Recognition;
  tone: PostTone;
  orgName?: string;
  actions: RowAction[];
}

// One recognition post (Figma 14.1): the photo with its status and ⋮ menu, the badge, name and details over it,
// then the shout-out and who gave it.
export default function PostCard({ recognition: r, tone, orgName, actions }: PostCardProps) {
  const view = postViewOf(r, orgName);
  const published = r.status === "PUBLISHED";

  return (
    <article className={cn("h-[377px] rounded-2xl overflow-clip flex flex-col text-white", TONES[tone])}>
      <div className="relative h-60 shrink-0 pt-3 pb-4 px-4 flex flex-col justify-between overflow-clip">
        <div aria-hidden className="absolute inset-0 pointer-events-none">
          {view.photo ? (
            <Image
              src={view.photo}
              alt=""
              fill
              sizes="360px"
              unoptimized={isRemote(view.photo)}
              className={view.logo ? "object-contain px-10 pt-14 pb-[104px]" : "object-cover"}
            />
          ) : (
            <span className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 size-[88px] rounded-full bg-white/15 flex items-center justify-center text-[28px] font-semibold">
              {initialsOf(view.name)}
            </span>
          )}
          <div className="absolute inset-0 bg-linear-to-b from-transparent from-35% to-[#000000d9]" />
        </div>

        <div className="relative flex items-center justify-between">
          <span
            className={cn(
              "px-2 py-1 max-sm:py-0.5 rounded-xl text-xs font-medium leading-4 whitespace-nowrap",
              published
                ? "bg-[linear-gradient(rgba(51,204,115,0.18),rgba(51,204,115,0.18)),linear-gradient(rgba(0,0,0,0.6),rgba(0,0,0,0.6))] text-[#73e599]"
                : "bg-[linear-gradient(rgba(255,255,255,0.1),rgba(255,255,255,0.1)),linear-gradient(rgba(0,0,0,0.6),rgba(0,0,0,0.6))] text-[#ccc]"
            )}
          >
            {published ? "Published" : "Draft"}
          </span>
          <RowActionsMenu
            ariaLabel={`Actions for ${view.name}'s recognition`}
            className="bg-[#00000099] shadow-none hover:bg-black/75"
            items={actions}
          />
        </div>

        <div className="relative flex flex-col gap-1 min-w-0">
          <AwardBadge label={view.badge} />
          <p className="text-base font-semibold leading-6 sm:truncate max-sm:line-clamp-2">{view.name}</p>
          <p className="text-xs leading-[19px] text-[#ffffffcc] truncate">{view.details}</p>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-4 flex flex-col justify-between">
        <p className="text-sm leading-5 line-clamp-2 break-words" title={r.description}>
          {r.description}
        </p>
        <div className="border-t border-[#ffffff1f] pt-3 flex items-center gap-2">
          <span className="size-10 shrink-0 rounded-[20px] bg-[#ffffff1f] flex items-center justify-center text-xs font-medium leading-4">
            {initialsOf(view.giver)}
          </span>
          <span className="flex-1 min-w-0 sm:truncate max-sm:line-clamp-2 text-sm leading-5">{view.giver}</span>
          <span className="shrink-0 max-sm:max-w-[45%] text-xs leading-[19px] text-[#ffffffb3] sm:whitespace-nowrap max-sm:text-right max-sm:line-clamp-2">{view.giverDetails}</span>
        </div>
      </div>
    </article>
  );
}
