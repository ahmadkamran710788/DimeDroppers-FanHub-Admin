"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Clock3, Trophy } from "lucide-react";
import FilterDropdown from "@/components/common/filter-dropdown";
import Loader from "@/components/common/loader";
import LogoMarquee from "@/components/common/logo-marquee";
import TeamAvatar from "@/components/common/team-avatar";
import type { MediaGame } from "@/components/organization/media/data";
import MediaEmpty from "@/components/organization/media/media-empty";
import { useGameDetail } from "@/components/organization/media/use-game-detail";
import { THREAD_FIRST_PAGE } from "@/components/organization/media/use-live-sides";
import { useOrgSponsors } from "@/components/organization/media/use-org-sponsors";
import { cn } from "@/utils/cn";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";
import { routes } from "@/utils/routes";
import type {
  GameDetailTeamSide,
  GameThreadDetail,
  ThreadAvailableFilters,
  ThreadFilterOption,
  ThreadItem,
  ThreadPhase,
} from "@/utils/types/game-detail";
import type { OrgSponsor, SponsorLogos, SponsorPlacement } from "@/utils/types/org-sponsors";

// The thread's phases, as Figma names them in the phase menu.
const PHASE_OPTIONS: { label: string; value: ThreadPhase }[] = [
  { label: "Pre-game", value: "pre" },
  { label: "Live game", value: "live" },
  { label: "Post-game", value: "final" },
];
const EMPTY: Record<ThreadPhase, { title: string; description: string }> = {
  pre: { title: "No pre-game posts yet", description: "They will appear here before the game starts." },
  live: { title: "No live updates yet", description: "They will appear here once the game starts." },
  final: { title: "No post-game recap yet", description: "It will appear here once the game ends." },
};

// Small label above a play, e.g. "2PT made".
const TYPE_LABELS: Record<string, string> = {
  twoPointMade: "2PT made",
  threePointMade: "3PT made",
  freeThrowMade: "FT made",
  timeout: "Timeout",
};
// The label on an engagement card's right (Figma "PREDICTION" / "POLL").
const KIND_LABELS: Partial<Record<ThreadItem["kind"], string>> = {
  prediction: "Prediction",
  poll: "Poll",
  sponsorOffer: "Offer",
  challenge: "Challenge",
  donation: "Donation",
  highlight: "Highlight",
  play: "Play",
  phase: "Phase",
};
// Items fans answer (a card with their choices), not timeline rows.
const ENGAGEMENT_KINDS: readonly ThreadItem["kind"][] = ["prediction", "poll", "sponsorOffer", "challenge", "donation"];

// "1-st Quarter" → "1st Quarter".
const cleanLabel = (label: string) => label.replace(/(\d)-(st|nd|rd|th)\b/gi, "$1$2");

// "2:16 PM".
const timeLabel = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
};

// A menu option per thing this game has in the phase, with its count.
const menuOptions = (allLabel: string, options: ThreadFilterOption[]) => [
  { label: allLabel, value: "" },
  ...options.map((o) => ({ label: `${cleanLabel(o.label)} (${o.count})`, value: String(o.value) })),
];

interface ChoiceOption {
  id: string;
  label: string;
  sub?: string;
  // A team choice's side, for its logo.
  side?: "HOME" | "AWAY";
  votes?: number;
}

// A prediction's or poll's choices (FanHubVotingCampaign.options): a team ("HOME" / "AWAY", with its team name) or
// a player (with jersey number and position), and its votes when the API counts them.
const optionsOf = (data: ThreadItem["data"]): ChoiceOption[] => {
  if (!Array.isArray(data.options)) return [];
  return data.options
    .map((o) => {
      const r = (o ?? {}) as Record<string, unknown>;
      const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
      const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
      const label = str(r.label) ?? str(r.name) ?? "";
      const player = [str(r.number) && `#${str(r.number)}`, str(r.position)].filter(Boolean).join(" · ");
      const sideRaw = (str(r.teamSide) ?? str(r.side) ?? str(r.value) ?? label).toUpperCase();
      const side = sideRaw === "HOME" || sideRaw === "AWAY" ? sideRaw : undefined;
      return {
        id: String(r.id ?? label),
        label: side ? (str(r.teamName) ?? str(r.schoolName) ?? label) : label,
        sub: player || (side ? undefined : str(r.teamName) || str(r.schoolName)),
        side,
        votes: num(r.votes) ?? num(r.voteCount) ?? num(r.totalVotes) ?? num(r.count),
      } satisfies ChoiceOption;
    })
    .filter((o) => o.label);
};

const votesLabel = (votes: number) => `${votes} ${votes === 1 ? "vote" : "votes"}`;

// Figma's card subtitle: "Twin Lakes Academy vs Sparks · Boys Basketball".
const sideName = (side: GameDetailTeamSide) => side.School || side.Team || "";
const matchupOf = (detail: GameThreadDetail) =>
  [[sideName(detail.Home), sideName(detail.Away)].filter(Boolean).join(" vs "), detail.game.sports].filter(Boolean).join(" · ");

// The one logo to draw on a light background: the sponsor's main logo (circular or landscape, as it chose),
// else the landscape one (servers before 24 Nov 2026 send no mainLogoUrl).
const mainLogoOf = (logos: SponsorLogos | null | undefined, fallback: string | null = null) =>
  (logos?.mainLogoUrl !== undefined ? logos.mainLogoUrl : logos?.logoUrl) ?? fallback;

// A sponsor's logo, or its brand name when it has no logo.
function SponsorMark({ sponsor }: { sponsor: OrgSponsor }) {
  const logoUrl = mainLogoOf(sponsor.logos, sponsor.logoUrl);
  return logoUrl ? (
    // The sponsor's logo from the API (any host), so it skips the image optimizer.
    <Image src={logoUrl} alt={sponsor.name} width={140} height={36} unoptimized className="h-9 w-auto max-w-45 object-contain" />
  ) : (
    <span className="whitespace-nowrap font-display text-[28px] font-extrabold uppercase italic leading-none tracking-tight text-black">
      {sponsor.name}
    </span>
  );
}

// The label ("Presented by", from the first sponsor) and every sponsor's logo: side by side when they fit,
// sliding when they don't.
function SponsorBanner({ sponsors }: { sponsors: OrgSponsor[] }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-[10px] bg-white px-5 py-3 max-sm:flex-col max-sm:gap-1.5">
      <span className="shrink-0 max-sm:max-w-full text-center text-base text-black">{sponsors[0].logos?.label || "Presented by"}</span>
      <LogoMarquee items={sponsors.map((s) => ({ key: s.sponsorId, node: <SponsorMark sponsor={s} /> }))} className="max-w-full" />
    </div>
  );
}

// The sponsors a tab's banner presents: those bought for that phase's game screens, else the Presenting
// Partners (HEADER). In the API's order (Presenting Partner first).
const PHASE_PLACEMENT: Record<ThreadPhase, SponsorPlacement> = { pre: "GAME_PRE", live: "GAME_LIVE", final: "GAME_POST" };
const sponsorsFor = (sponsors: OrgSponsor[], phase: ThreadPhase) => {
  const forPhase = sponsors.filter((s) => s.placements.includes(PHASE_PLACEMENT[phase]));
  return forPhase.length ? forPhase : sponsors.filter((s) => s.placements.includes("HEADER"));
};

// The sponsor slot behind each engagement card, by phase (the backend's activation catalog keys).
const SLOT_KEYS: Partial<Record<ThreadItem["kind"], Partial<Record<ThreadPhase, string[]>>>> = {
  prediction: { pre: ["PREDICTIONS"], live: ["LIVE_PREDICTIONS", "PREDICTIONS"], final: ["PREDICTIONS"] },
  poll: { pre: ["LIVE_VOTE"], live: ["LIVE_VOTE"], final: ["POST_GAME_VOTE", "LIVE_VOTE"] },
  challenge: { pre: ["CHALLENGES_QUESTS"], live: ["CHALLENGES_QUESTS"], final: ["CHALLENGES_QUESTS"] },
  sponsorOffer: { pre: ["PARTNER_OFFERS"], live: ["PARTNER_OFFERS"], final: ["PARTNER_OFFERS"] },
  donation: { pre: ["CAMPAIGNS"], live: ["CAMPAIGNS"], final: ["CAMPAIGNS"] },
};

// Slots whose card shows the sponsor's round badge (the circular logo, else its icon) rather than the banner logo.
const BADGE_SLOTS = new Set(["PARTNER_OFFERS"]);

type SlotSponsor = { name: string; logos: SponsorLogos; badge: boolean };

// The sponsor that bought this card's slot in a running package, with the slot's own logos (else the
// sponsor's). The list is in the API's order (Presenting Partner first), so the first match wins.
const slotSponsorFor = (sponsors: OrgSponsor[], item: ThreadItem): SlotSponsor | undefined => {
  const keys = SLOT_KEYS[item.kind]?.[item.phase] ?? [];
  for (const key of keys) {
    for (const s of sponsors) {
      const slot = (s.packages ?? [])
        .filter((p) => p.status === "ACTIVE" && p.visibleToFans)
        .flatMap((p) => p.slots)
        .find((sl) => sl.catalogKey === key);
      const logos = slot && (slot.logos ?? s.logos);
      if (logos) return { name: s.name, logos, badge: BADGE_SLOTS.has(key) };
    }
  }
};

// "Presented by" and the slot sponsor's logo (or name), under an engagement card. An offer card shows the round
// badge, as the app does, when the sponsor has one.
function CardSponsor({ sponsor }: { sponsor: SlotSponsor }) {
  const logoUrl = mainLogoOf(sponsor.logos);
  const badgeUrl = sponsor.badge ? sponsor.logos.badgeUrl : null;
  return (
    <div className="flex items-center gap-2 border-t border-white/10 pt-3 text-sm text-white/60">
      <span>{sponsor.logos.label || "Presented by"}</span>
      {badgeUrl ? (
        // The sponsor's logo from the API (any host), so it skips the image optimizer.
        <Image
          src={badgeUrl}
          alt={sponsor.name}
          width={28}
          height={28}
          unoptimized
          className="size-7 rounded-full bg-white object-cover"
        />
      ) : logoUrl ? (
        // The sponsor's logo from the API (any host), so it skips the image optimizer.
        <span className="rounded-md bg-white px-2 py-1">
          <Image src={logoUrl} alt={sponsor.name} width={80} height={20} unoptimized className="h-5 w-auto max-w-24 object-contain" />
        </span>
      ) : (
        <span className="font-semibold text-white">{sponsor.name}</span>
      )}
    </div>
  );
}

// Figma "Event" card: a 40px icon circle, the kind and time ("PHASE · 2:16 PM"), the title and an optional line,
// and a play's score on the right.
function EventCard({
  icon,
  label,
  title,
  body,
  score,
}: {
  icon: ReactNode;
  label: string;
  title: string;
  body?: string | null;
  score?: string | null;
}) {
  return (
    <li className="flex items-start gap-3 rounded-[12px] bg-[#ffffff0a] p-4">
      {icon}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-xs font-medium leading-4 uppercase text-[#ffffff99]">{label}</p>
        <p className="text-base font-semibold leading-6 text-white break-words">{title}</p>
        {body && <p className="text-xs leading-[19px] text-[#ffffff99] break-words">{body}</p>}
      </div>
      {score && <span className="self-center pl-2 text-base font-semibold leading-6 text-white whitespace-nowrap">{score}</span>}
    </li>
  );
}

function IconCircle({ src }: { src: string }) {
  return (
    <span className="size-10 shrink-0 rounded-full bg-[#ffffff14] flex items-center justify-center">
      <Image src={src} alt="" width={24} height={24} className="size-6" />
    </span>
  );
}

// A phase change, or anything else that isn't a play: a quarter's start or end gets the flag, the rest (tip-off,
// final, …) the play circle.
function PhaseCard({ item }: { item: ThreadItem }) {
  const marker = /quarter|half|period/i.test(`${item.subKind} ${item.title}`);
  return (
    <EventCard
      icon={<IconCircle src={marker ? "/icons/icon-flag-24.svg" : "/icons/icon-play-circle-24.svg"} />}
      label={[KIND_LABELS[item.kind] ?? item.kind, timeLabel(item.at)].filter(Boolean).join(" · ")}
      title={cleanLabel(item.title)}
      body={item.body}
    />
  );
}

// A play: the scoring team's logo, what happened and the score after it.
function PlayCard({ item, detail }: { item: ThreadItem; detail: GameThreadDetail }) {
  const side = item.data.teamSide === "HOME" ? detail.Home : item.data.teamSide === "AWAY" ? detail.Away : null;
  return (
    <EventCard
      icon={
        side ? (
          <TeamAvatar name={side.Team || side.School || ""} logo={side.Logo || FALLBACK_CREST} size={40} className="size-10" />
        ) : (
          <span className="size-10 shrink-0 rounded-full bg-[#ffffff14] flex items-center justify-center">
            <Clock3 className="size-6 text-white" strokeWidth={1.5} />
          </span>
        )
      }
      label={[TYPE_LABELS[item.subKind] ?? "Play", timeLabel(item.at)].filter(Boolean).join(" · ")}
      title={item.title}
      body={item.body}
      score={item.data.score}
    />
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// A prediction, poll, offer, …: read-only here (fans answer it in the app). Figma "Card · Predict the game": the
// teams side by side with their logos, or the players two to a row with their initials. Once it is resolved, the
// winning choice is outlined in green with a trophy and the others are dimmed.
function EngagementCard({ item, detail, sponsor }: { item: ThreadItem; detail: GameThreadDetail; sponsor?: SlotSponsor }) {
  const options = optionsOf(item.data);
  const winners = Array.isArray(item.data.winningOptionIds) ? (item.data.winningOptionIds as string[]) : [];
  const teams = options.length > 0 && options.every((o) => o.side);
  return (
    <li className="flex flex-col gap-4 rounded-[12px] bg-[#ffffff0a] p-4 shadow-[inset_0px_-1px_0px_0px_#ffffff33]">
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-base font-semibold leading-6 text-white break-words">{item.title}</p>
          <p className="text-xs leading-[19px] text-[#ffffff99] break-words">{item.body || matchupOf(detail)}</p>
        </div>
        <p className="shrink-0 text-xs font-medium leading-4 uppercase text-[#ffffffb3]">{KIND_LABELS[item.kind] ?? item.kind}</p>
      </div>
      {options.length > 0 && (
        <ul className={cn("grid gap-2", teams ? "grid-cols-1 sm:grid-cols-2 gap-3" : "grid-cols-1 sm:grid-cols-2")}>
          {options.map((o) => {
            const won = winners.includes(o.id);
            const side = o.side === "HOME" ? detail.Home : o.side === "AWAY" ? detail.Away : null;
            return (
              <li
                key={o.id}
                className={cn(
                  "flex items-center gap-3 rounded-[8px] bg-[#ffffff1a]",
                  teams ? "px-4 py-3" : "px-3 py-2",
                  won && "ring-1 ring-inset ring-success",
                  winners.length > 0 && !won && "opacity-60"
                )}
              >
                {side ? (
                  <TeamAvatar name={o.label} logo={side.Logo || FALLBACK_CREST} size={40} className="size-10 bg-white" />
                ) : (
                  <span className="size-10 shrink-0 rounded-full bg-[#ffffff1f] flex items-center justify-center text-xs font-medium leading-4 text-white">
                    {initials(o.label)}
                  </span>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-sm leading-5 text-white truncate">{o.label}</span>
                  {(o.votes !== undefined || o.sub) && (
                    <span className="text-xs leading-[19px] text-[#ffffff99] truncate">
                      {o.votes !== undefined ? votesLabel(o.votes) : o.sub}
                    </span>
                  )}
                </div>
                {won && <Trophy className="size-5 shrink-0 text-success" strokeWidth={2} aria-label="Winner" />}
              </li>
            );
          })}
        </ul>
      )}
      {sponsor && <CardSponsor sponsor={sponsor} />}
    </li>
  );
}

function ThreadItemView({ item, detail, sponsors }: { item: ThreadItem; detail: GameThreadDetail; sponsors: OrgSponsor[] }) {
  if (ENGAGEMENT_KINDS.includes(item.kind) && item.subKind !== "resolved")
    return <EngagementCard item={item} detail={detail} sponsor={slotSponsorFor(sponsors, item)} />;
  if (item.kind === "play") return <PlayCard item={item} detail={detail} />;
  return <PhaseCard item={item} />;
}

// A game's thread from GET /game-detail/games/{id}/thread: the whole thread comes in one list and the phase menu
// shows one phase of it (opening on the game's current one). The live phase is under its quarters' labels. The
// Engagement (and, live, Quarters) menus list only what this game has in that phase (`availableFilters`).
// The phase each game's thread last showed, so going to Game details or Chat and back keeps it (and never flashes
// another phase while the thread reloads).
const shownPhase = new Map<string, ThreadPhase>();

function ApiThread({ gameId }: { gameId: string }) {
  // null: the game's opening phase (worked out below).
  const [picked, setPicked] = useState<ThreadPhase | null>(() => shownPhase.get(gameId) ?? null);
  const [period, setPeriod] = useState("");
  const [engagement, setEngagement] = useState("");
  // Only the sponsors shown at this game (a package can be sold in parts, each for certain games).
  const { sponsors } = useOrgSponsors(gameId);
  const { data, error, loading } = useGameDetail<GameThreadDetail>(routes.api.gameDetailThread(gameId), {
    ...(period && { period }),
    // The API only narrows the engagement items and keeps the plays, so picking one hides the plays too.
    ...(engagement && { engagement, plays: "none" }),
    ...THREAD_FIRST_PAGE,
  });

  // The menus' options describe the whole game whatever is picked, so the last ones are kept while a filtered call
  // loads (the menus don't blink away).
  const [available, setAvailable] = useState<ThreadAvailableFilters | null>(null);
  if (data?.availableFilters && data.availableFilters !== available) setAvailable(data.availableFilters);

  // The game's current phase, unless it has nothing while another does (a game whose status was never moved on
  // still says "pre" with its posts under live).
  const has = (p: ThreadPhase) => (data?.phaseCounts?.[p] ?? data?.items.filter((i) => i.phase === p).length ?? 0) > 0;
  const current = data?.currentPhase ?? "pre";
  const opening = has(current) ? current : (PHASE_OPTIONS.map((o) => o.value).find(has) ?? current);
  // Worked out once, from the unfiltered thread, so picking an engagement type never moves the phase.
  const [opened, setOpened] = useState<ThreadPhase | null>(null);
  if (data && !opened && !period && !engagement) {
    setOpened(opening);
    if (!picked) shownPhase.set(gameId, opening);
  }
  const resolved = picked ?? opened ?? (data ? opening : null);
  const phase = resolved ?? "pre";
  // Quarter start / end markers stay in the API's answer; with an engagement picked only that kind is shown.
  const items = (data?.items ?? []).filter((i) => i.phase === phase && (!engagement || i.kind === engagement));
  const bannerSponsors = sponsors ? sponsorsFor(sponsors, phase) : [];
  const phaseOptions = available?.[phase];
  // A single section (Pre-game, Post-game) is the whole phase, so there's nothing to narrow.
  const periods = phaseOptions && phaseOptions.periods.length > 1 ? phaseOptions.periods : [];
  const halves = data?.boundaries.periodFormat === "HALVES";

  // Live items in feed order, cut where the quarter changes.
  const groups: { key: string; label: string; items: ThreadItem[] }[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last?.key === item.periodKey) last.items.push(item);
    else {
      const label = data?.sections.find((s) => s.key === item.periodKey)?.label ?? item.periodLabel;
      groups.push({ key: item.periodKey, label: cleanLabel(label), items: [item] });
    }
  }

  const filtered = !!(period || engagement);
  const view = (item: ThreadItem) => data && <ThreadItemView key={item.id} item={item} detail={data} sponsors={sponsors ?? []} />;

  // A newly picked game shows only the loader until its phase is known, so no other phase flashes first.
  if (!resolved) return error ? <MediaEmpty title="Couldn’t load the thread" description={error} /> : <Loader className="m-10 self-center" />;

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Figma "Thread controls": the phase and engagement menus, 16px apart. */}
      <div className="flex flex-wrap items-center gap-4">
        <FilterDropdown
          variant="glass"
          label="Phase"
          options={PHASE_OPTIONS}
          value={phase}
          onChange={(v) => {
            setPicked(v as ThreadPhase);
            shownPhase.set(gameId, v as ThreadPhase);
            setPeriod("");
            setEngagement("");
          }}
          clearable={false}
        />
        <FilterDropdown
          variant="glass"
          label="All engagement"
          options={menuOptions("All engagement", phaseOptions?.engagement ?? [])}
          value={engagement}
          onChange={setEngagement}
          clearable={false}
        />
        {periods.length > 0 && (
          <FilterDropdown
            variant="glass"
            label={halves ? "All halves" : "All quarters"}
            options={menuOptions(halves ? "All halves" : "All quarters", periods)}
            value={period}
            onChange={setPeriod}
            clearable={false}
          />
        )}
      </div>

      {/* Nothing until the sponsors load, and no banner when the organisation has none. */}
      {bannerSponsors.length > 0 && <SponsorBanner sponsors={bannerSponsors} />}

      {loading ? (
        <Loader className="m-10 self-center" />
      ) : data && items.length > 0 ? (
        // Figma "Thread feed": cards 16px apart; live, each quarter's label over its cards.
        <ul className="flex flex-col gap-4">
          {phase === "live"
            ? groups.flatMap((g, i) => [
                <li key={`${g.key}-${i}`} className="text-xs font-medium leading-4 uppercase text-[#ffffffb3]">
                  {g.label}
                </li>,
                ...g.items.map(view),
              ])
            : items.map(view)}
        </ul>
      ) : error ? (
        <MediaEmpty title="Couldn’t load the thread" description={error} />
      ) : filtered ? (
        <MediaEmpty title="Nothing matches these filters" description="Try another engagement type or quarter." />
      ) : (
        <MediaEmpty {...EMPTY[phase]} />
      )}
    </div>
  );
}

// "Game thread" tab: the game's thread from the game-detail API.
export default function GameThread({ game }: { game: MediaGame }) {
  if (!game.fromApi) return <MediaEmpty title="No thread for this game" description="Its posts will appear here once it is set up." />;
  return <ApiThread key={game.id} gameId={game.id} />;
}
