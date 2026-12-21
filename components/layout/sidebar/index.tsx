"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { routes } from "@/utils/routes";
import { backendFetch } from "@/utils/api-call";
import { orgKindOf, useAuth, type OrgKind } from "@/context/auth";
import SidebarFrame, { type NavSection } from "@/components/layout/sidebar-frame";
import type { FanWallDraftPage } from "@/utils/types/fan-wall";
import {
  BadgePercent,
  Bot,
  Briefcase,
  CreditCard,
  FileText,
  GitFork,
  HandHeart,
  Layers,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Trophy,
  type LucideProps,
} from "lucide-react";

// Setup Wizard is not in the sidebar: first-time setup is a full-screen flow after
// sign-in, and afterwards the organization is edited from Profile. Profile isn't in the sidebar either (the
// design has no link for it): it opens from the account menu under the avatar in the header.

// Pages the design has no icon for get the lucide one in the same line style: 22px, a 2px stroke.
const LUCIDE: LucideProps = { size: 22, strokeWidth: 2, absoluteStrokeWidth: true };

// The sidebar, grouped into titled sections. Icons under /icons/nav are the Figma ones.
const NAV_SECTIONS: NavSection[] = [
  {
    title: "Command",
    items: [
      { icon: "/icons/nav/grid.svg", label: "Command Center", href: routes.ui.commandCenter },
      { icon: "/icons/nav/calendar.svg", label: "Schedule", href: routes.ui.schedule },
    ],
  },
  {
    title: "Operations",
    items: [
      { icon: "/icons/nav/users.svg", label: "Teams", href: routes.ui.teams },
      { icon: "/icons/nav/clipboard.svg", label: "Scorekeeper Requests", href: routes.ui.scorekeeperRequests },
      { icon: "/icons/nav/video.svg", label: "Videographer Requests", href: routes.ui.videographerRequests },
      // What Fan Hub moderation hid or removed on the Fan Wall and pools (FANHUB_MODERATION_ADMIN.md §8–9).
      { icon: <ShieldCheck {...LUCIDE} />, label: "Moderation", href: routes.ui.moderation },
      { icon: "/icons/nav/link.svg", label: "External Links", href: routes.ui.externalLinks },
      { icon: "/icons/nav/message-square.svg", label: "Communications", href: routes.ui.communications },
    ],
  },
  {
    title: "Game Day",
    items: [
      { icon: "/icons/nav/tag.svg", label: "Buy Tickets", href: routes.ui.buyTickets },
      { icon: "/icons/nav/image.svg", label: "Media", href: routes.ui.media },
      // Digital Collectibles is hidden for now; its page still opens at routes.ui.digitalCollectibles.
      { icon: "/icons/nav/shopping-bag.svg", label: "Team Shop", href: routes.ui.teamShop },
    ],
  },
  {
    title: "Fan & Engagement",
    items: [
      { icon: "/icons/nav/star.svg", label: "Engagement", href: routes.ui.engagement },
      { icon: "/icons/nav/award.svg", label: "Recognition & Fan Wall", href: routes.ui.recognition },
      { icon: "/icons/nav/heart.svg", label: "Fundraising", href: routes.ui.fundraising },
    ],
  },
  {
    // Closed by default, as in the design; "NEW" on its title points to the Sponsor AI Agent inside.
    title: "Business",
    defaultCollapsed: true,
    badge: "NEW",
    items: [
      { icon: <Briefcase {...LUCIDE} />, label: "Sponsors", href: routes.ui.sponsors },
      { icon: <Bot {...LUCIDE} />, label: "Sponsor AI Agent", href: routes.ui.sponsorAiAgent, badge: "NEW" },
      { icon: <MessageCircle {...LUCIDE} />, label: "Sponsor Messages", href: routes.ui.sponsorMessages },
      { icon: <HandHeart {...LUCIDE} />, label: "Fundable Needs", href: routes.ui.fundableNeeds },
      { icon: <CreditCard {...LUCIDE} />, label: "Virtual Cards", href: routes.ui.virtualCards },
      { icon: <BadgePercent {...LUCIDE} />, label: "Affiliate Program", href: routes.ui.affiliateProgram },
      { icon: <Package {...LUCIDE} />, label: "Inventory", href: routes.ui.inventory },
    ],
  },
  {
    // Opens and closes like the other groups, as in the design.
    title: "Account",
    items: [{ icon: "/icons/nav/dollar-sign.svg", label: "Billing Info", href: routes.ui.billingInfo }],
  },
  {
    title: "System",
    items: [
      // Hidden until the Analytics page is built.
      // { icon: "/icons/icon-analytics.svg", label: "Analytics", href: "#" },
      { icon: "/icons/nav/settings.svg", label: "Settings", href: "#" },
      { icon: "/icons/nav/help-circle.svg", label: "Help Center", href: routes.ui.helpCenter },
    ],
  },
];

// Tournament only: one event's data, under Schedule in the Command section.
const TOURNAMENT_COMMAND_ITEMS: NavSection["items"] = [
  { icon: <Layers {...LUCIDE} />, label: "Divisions", href: routes.ui.divisions },
  { icon: <MapPin {...LUCIDE} />, label: "Venues", href: routes.ui.venues },
  { icon: <Trophy {...LUCIDE} />, label: "Standings", href: routes.ui.standings },
  { icon: <GitFork {...LUCIDE} />, label: "Brackets", href: routes.ui.brackets },
];

// Tournament only: the event documents fans see, after Communications in Operations.
const TOURNAMENT_OPERATIONS_ITEMS: NavSection["items"] = [
  { icon: <FileText {...LUCIDE} />, label: "Docs & General Info", href: routes.ui.docsGeneralInfo },
];

// The sections for this org: a tournament gets its event pages after Schedule and Docs & General Info
// after Communications; a school's sidebar is unchanged. `pendingUploads` puts the count of fan uploads
// waiting for review on Recognition & Fan Wall.
const sectionsFor = (isTournament: boolean, pendingUploads: number): NavSection[] =>
  NAV_SECTIONS.map((s) => {
    let items = s.items.map((item) => {
      // Figma names the first page after the kind of org, as the top bar does on it.
      if (item.href === routes.ui.commandCenter)
        return { ...item, label: isTournament ? "Tournament Dashboard" : "School Dashboard" };
      if (item.href === routes.ui.recognition && pendingUploads > 0)
        return { ...item, badge: pendingUploads > 99 ? "99+" : String(pendingUploads) };
      return item;
    });
    if (isTournament && s.title === "Command") items = [...items, ...TOURNAMENT_COMMAND_ITEMS];
    if (isTournament && s.title === "Operations") {
      const at = items.findIndex((i) => i.href === routes.ui.communications) + 1;
      items = [...items.slice(0, at), ...TOURNAMENT_OPERATIONS_ITEMS, ...items.slice(at)];
    }
    return { ...s, items };
  });

// How many fan uploads wait for review (the Recognition page's PENDING gallery). Read again on every
// page change, so the badge drops once they're reviewed. Nothing shows if it can't be read.
function usePendingUploads(): number {
  const pathname = usePathname();
  const [count, setCount] = useState(0);
  useEffect(() => {
    let cancelled = false;
    backendFetch(`${routes.api.fanWallDrafts}?status=PENDING&page=1&limit=1`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: FanWallDraftPage[] } | null) => {
        if (!cancelled) setCount(json?.data?.[0]?.pagination?.total ?? 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);
  return count;
}

// The redesign's logo (the mark, "fan hub" and "School", 128×38). Tournament keeps its own logo until it's
// designed; the plain one shows until the org's type is known.
const LOGOS: Record<OrgKind, { src: string; alt: string; width: number; height: number }> = {
  school: { src: "/logo-fanhub-school.svg", alt: "Fan Hub School", width: 128, height: 38 },
  tournament: { src: "/DDLogo-tournament.svg", alt: "Dime Dropper Tournament", width: 162, height: 46 },
};

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { org } = useAuth();
  const kind = orgKindOf(org);
  const logo = kind ? LOGOS[kind] : null;
  const pendingUploads = usePendingUploads();

  return (
    <SidebarFrame
      logo={
        logo ? (
          <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="shrink-0" priority />
        ) : (
          <Image src="/DDLogo.svg" alt="Dime Dropper" width={162} height={32} className="shrink-0" priority />
        )
      }
      sections={sectionsFor(kind === "tournament", pendingUploads)}
      open={open}
      onClose={onClose}
    />
  );
}
