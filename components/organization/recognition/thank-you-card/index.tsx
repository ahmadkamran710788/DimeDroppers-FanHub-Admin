import Image from "next/image";
import { CalendarDays, Handshake, Heart, Megaphone } from "lucide-react";
import type { ReactNode } from "react";
import { cardBackground } from "@/components/organization/recognition/add-recognition/data";
import { cn } from "@/utils/cn";
import type { Recognition, SponsorTier } from "@/utils/types/recognition";

// The API sends no colour for these cards (hexColor null), so the panel gives each kind its own: teal for donors,
// slate for sponsors (two of Details' card colours).
const DONOR_COLOR = "linear-gradient(160deg,#0F766E,#115E59 60%,#134E4A)";
const SPONSOR_COLOR = "linear-gradient(160deg,#475569,#334155 55%,#0F172A)";

const TIER_LABEL: Record<SponsorTier, string> = {
  COMMUNITY_PARTNER: "Community Partner",
  FAN_ENGAGEMENT_PARTNER: "Fan Engagement Partner",
  PRESENTING_PARTNER: "Presenting Partner",
};

const DIVIDER = "pb-4 border-b border-white/20";

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Number.isInteger(n) ? 0 : 2 });

const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const initials = (name: string | null | undefined) =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// Remote (presigned) images are drawn as they are: no image host is configured for the optimizer.
const isRemote = (src: string) => src.startsWith("http");

// The "Thank You" award badge both cards carry (awardBadge THANK_YOU).
function ThankYouBadge() {
  return (
    <span className="self-start h-7 px-2.5 rounded-full flex items-center gap-1.5 bg-white/15 text-xs font-semibold">
      <Heart className="size-3.5 shrink-0 fill-current text-rose-300" strokeWidth={2} />
      Thank You
    </span>
  );
}

// One line with an icon: the campaign, the package, the date.
function Line({ icon, children, muted = false }: { icon: ReactNode; children: ReactNode; muted?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2 min-w-0", muted ? "text-xs text-white/75" : "text-sm font-semibold")}>
      <span className="shrink-0 flex">{icon}</span>
      <span className="truncate">{children}</span>
    </span>
  );
}

// The thank-you text, a few lines then faded.
const Description = ({ text }: { text: string }) => <p className="text-[15px] leading-snug text-white/95 line-clamp-4">{text}</p>;

// DONOR_DONATION: the fan's photo (or initials), name and what they gave, then the campaign it went to and the
// thank-you (their own message when they wrote one).
function DonorBody({ r }: { r: Recognition }) {
  const donor = r.donor;
  const donation = r.donation;
  const name = donor?.name || "A supporter";
  const photo = donor?.profileUrl;
  const details = [r.sport, r.eventId ? null : r.schoolName].filter(Boolean).join(" · ");
  return (
    <>
      <div className={cn("flex items-start gap-3", DIVIDER)}>
        <span className="relative size-14 shrink-0 rounded-full overflow-hidden bg-white/15 ring-2 ring-white/30 flex items-center justify-center text-lg font-bold">
          {photo ? <Image src={photo} alt={name} fill sizes="56px" unoptimized={isRemote(photo)} className="object-cover" /> : initials(name)}
        </span>
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <ThankYouBadge />
          <span className="text-lg font-bold leading-tight truncate">{name}</span>
          <span className="text-xs text-white/75 truncate">{details || "Donor"}</span>
        </div>
        {donation && (
          <div className="shrink-0 flex flex-col items-end pt-1">
            <span className="text-[11px] uppercase text-white/70">Donated</span>
            <span className="text-base font-bold">{money(donation.amount)}</span>
          </div>
        )}
      </div>
      {donation && (
        <div className="flex flex-col gap-1.5">
          <Line icon={<Megaphone className="size-4" strokeWidth={2} />}>{donation.campaign.title}</Line>
          <Line muted icon={<CalendarDays className="size-3.5" strokeWidth={2} />}>
            {dateOf(donation.donatedAt)}
          </Line>
        </div>
      )}
    </>
  );
}

// SPONSOR_PACKAGE: the sponsor's logo on a white plate (its initials when it has none), name and partner tier,
// then the package (and, for a tournament, the event it was bought for) and the thank-you.
function SponsorBody({ r }: { r: Recognition }) {
  const sponsor = r.sponsor;
  const pack = r.sponsorPackage;
  const name = sponsor?.name || "Sponsor";
  const logo = sponsor?.logos?.mainLogoUrl || sponsor?.logoUrl || sponsor?.logos?.logoUrl || sponsor?.logos?.badgeUrl || null;
  const tier = pack?.tier ? TIER_LABEL[pack.tier] : null;
  return (
    <>
      <div className={cn("flex items-start gap-4", DIVIDER)}>
        <span className="relative w-24 h-16 shrink-0 rounded-[10px] overflow-hidden bg-white flex items-center justify-center text-lg font-bold text-[#0b1c2d]">
          {logo ? (
            <Image src={logo} alt={name} fill sizes="96px" unoptimized={isRemote(logo)} className="object-contain p-2" />
          ) : (
            initials(name)
          )}
        </span>
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <ThankYouBadge />
          <span className="text-lg font-bold leading-tight truncate">{name}</span>
          {tier && <span className="text-xs text-white/75 truncate">{tier}</span>}
        </div>
      </div>
      {pack && (
        <div className="flex flex-col gap-1.5">
          <Line icon={<Handshake className="size-4" strokeWidth={2} />}>
            {[pack.name, pack.eventName].filter(Boolean).join(" · ")}
          </Line>
          <Line muted icon={<CalendarDays className="size-3.5" strokeWidth={2} />}>
            {`Partner since ${dateOf(pack.activatedAt)}`}
          </Line>
        </div>
      )}
    </>
  );
}

interface ThankYouCardProps {
  recognition: Recognition;
  className?: string;
}

// A donor or sponsor recognition as fans see it on the wall: the same card as a player recognition (rounded,
// coloured, the badge and the text), led by the donor or the sponsor. The backend makes these when a donation
// is paid or a sponsor package goes active.
export default function ThankYouCard({ recognition: r, className }: ThankYouCardProps) {
  const isDonor = r.template === "DONOR_DONATION";
  return (
    <div
      className={cn("rounded-[14px] p-5 flex flex-col gap-4 overflow-hidden text-white text-left", className)}
      style={{ background: r.hexColor ? cardBackground(r.hexColor) : isDonor ? DONOR_COLOR : SPONSOR_COLOR }}
    >
      {isDonor ? <DonorBody r={r} /> : <SponsorBody r={r} />}
      {r.description && <Description text={r.description} />}
    </div>
  );
}

// Sample cards for the template gallery (Add Recognition → Choose a Template), in the API's shape.
const SAMPLE_BASE = {
  schoolId: "",
  eventId: null,
  status: "PUBLISHED",
  awardBadge: "THANK_YOU",
  hexColor: null,
  period: null,
  createdAt: "2026-12-22T15:04:11.000Z",
  recognizedBy: { type: null, id: null, name: null, role: null },
  player: { type: null, id: null, name: null, jerseyNumber: null, position: null, grade: null, teamName: null, fan: null },
  scheduleEventId: null,
  game: null,
} as const;

export const SAMPLE_DONOR_RECOGNITION: Recognition = {
  ...SAMPLE_BASE,
  id: "sample-donor",
  category: "DONOR",
  template: "DONOR_DONATION",
  description: "Thank you for supporting New uniforms",
  teamId: null,
  sport: "Basketball",
  schoolName: "Twin Lakes Academy",
  donor: { fanId: "", name: "Alex Morgan", profileUrl: null },
  donation: { id: "", amount: 50, donatedAt: "2026-12-22T15:04:05.000Z", campaign: { id: "", title: "New uniforms" } },
  sponsor: null,
  sponsorPackage: null,
};

export const SAMPLE_SPONSOR_RECOGNITION: Recognition = {
  ...SAMPLE_BASE,
  id: "sample-sponsor",
  category: "SPONSOR",
  template: "SPONSOR_PACKAGE",
  description: "Thank you Acme Pizza for sponsoring us as Community Partner",
  teamId: null,
  sport: null,
  schoolName: null,
  donor: null,
  donation: null,
  sponsor: { sponsorId: "", name: "Acme Pizza", logoUrl: null, logos: null },
  sponsorPackage: { orderId: "", name: "Community Partner", tier: "COMMUNITY_PARTNER", eventName: null, activatedAt: "2026-12-22T15:10:40.000Z" },
};

// The two templates the backend fills in by itself, for the template gallery.
export const AUTOMATIC_TEMPLATES: { audience: "Donor" | "Sponsor"; name: string; description: string; sample: Recognition }[] = [
  {
    audience: "Donor",
    name: "Donor Thank You",
    description: "Posted when a signed-in fan's donation to one of your campaigns is paid: the fan, the amount and the campaign.",
    sample: SAMPLE_DONOR_RECOGNITION,
  },
  {
    audience: "Sponsor",
    name: "Sponsor Thank You",
    description: "Posted when a sponsor's package goes active: their logo, partner tier and package.",
    sample: SAMPLE_SPONSOR_RECOGNITION,
  },
];
