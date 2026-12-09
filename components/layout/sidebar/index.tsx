"use client";

import { routes } from "@/utils/routes";
import { useSetup } from "@/context/setup";
import Image from "next/image";
import { orgKindOf, useAuth, type OrgKind } from "@/context/auth";
import SidebarFrame, { type NavSection } from "@/components/layout/sidebar-frame";
import { BadgePercent, Bot, BotMessageSquare, ClipboardList, CreditCard, FileText, GitFork, HandHeart, LayoutDashboard, Layers, MapPin, MessagesSquare, ShoppingBag, Sparkles, Star, Trophy, Video, Wallet } from "lucide-react";

// Setup Wizard is not in the sidebar: first-time setup is a full-screen flow after
// sign-in, and afterwards the organization is edited from Profile.

// The sidebar, grouped into titled sections.
const NAV_SECTIONS: NavSection[] = [
  {
    title: "Profile",
    items: [{ icon: "/icons/icon-user.svg", label: "Profile", href: routes.ui.profile }],
  },
  {
    title: "Command",
    items: [
      { icon: <LayoutDashboard className="size-6" strokeWidth={1.5} />, label: "Command Center", href: routes.ui.commandCenter },
      { icon: "/icons/icon-calendar.svg", label: "Schedule", href: routes.ui.schedule },
    ],
  },
  {
    title: "Operations",
    items: [
      { icon: "/icons/icon-users.svg", label: "Teams", href: routes.ui.teams },
      { icon: <ClipboardList className="size-6" strokeWidth={1.5} />, label: "Scorekeeper Requests", href: routes.ui.scorekeeperRequests },
      { icon: <Video className="size-6" strokeWidth={1.5} />, label: "Videographer Requests", href: routes.ui.videographerRequests },
      { icon: "/icons/icon-link.svg", label: "External Links", href: routes.ui.externalLinks },
      { icon: <MessagesSquare className="size-6" strokeWidth={1.5} />, label: "Communications", href: routes.ui.communications },
      { icon: <BotMessageSquare className="size-6" strokeWidth={1.5} />, label: "FanHub AI", href: routes.ui.fanhubAi },
    ],
  },
  {
    title: "Game Day",
    items: [
      { icon: "/icons/icon-ticket.svg", label: "Buy Tickets", href: routes.ui.buyTickets },
      { icon: "/icons/icon-media.svg", label: "Media", href: routes.ui.media },
      // Digital Collectibles is hidden for now; its page still opens at routes.ui.digitalCollectibles.
      { icon: <ShoppingBag className="size-6" strokeWidth={1.5} />, label: "Team Shop", href: routes.ui.teamShop },
    ],
  },
  {
    title: "Fan & Engagement",
    items: [
      { icon: <Sparkles className="size-6" strokeWidth={1.5} />, label: "Engagement", href: routes.ui.engagement },
      { icon: <Star className="size-6" strokeWidth={1.5} />, label: "Recognition & Fan Wall", href: routes.ui.recognition },
      { icon: "/icons/icon-donations.svg", label: "Fundraising", href: routes.ui.fundraising },
    ],
  },
  {
    title: "Business",
    items: [
      { icon: "/icons/icon-business.svg", label: "Sponsors", href: routes.ui.sponsors },
      { icon: <Bot className="size-6" strokeWidth={1.5} />, label: "Sponsor AI Agent", href: routes.ui.sponsorAiAgent, badge: "NEW" },
      { icon: "/icons/icon-sponsor-messages.svg", label: "Sponsor Messages", href: routes.ui.sponsorMessages },
      { icon: <HandHeart className="size-6" strokeWidth={1.5} />, label: "Fundable Needs", href: routes.ui.fundableNeeds },
      { icon: <CreditCard className="size-6" strokeWidth={1.5} />, label: "Virtual Cards", href: routes.ui.virtualCards },
      { icon: <BadgePercent className="size-6" strokeWidth={1.5} />, label: "Affiliate Program", href: routes.ui.affiliateProgram },
      { icon: "/icons/icon-bolt.svg", label: "Inventory", href: routes.ui.inventory },
    ],
  },
  {
    title: "Account",
    items: [{ icon: <Wallet className="size-6" strokeWidth={1.5} />, label: "Billing Info", href: routes.ui.billingInfo }],
  },
  {
    title: "System",
    items: [
      // Hidden until the Analytics page is built.
      // { icon: "/icons/icon-analytics.svg", label: "Analytics", href: "#" },
      { icon: "/icons/icon-settings.svg", label: "Settings", href: "#" },
      { icon: "/icons/icon-help2.svg", label: "Help Center", href: routes.ui.helpCenter },
    ],
  },
];

// Tournament only: one event's data, under Schedule in the Command section.
const TOURNAMENT_COMMAND_ITEMS: NavSection["items"] = [
  { icon: <Layers className="size-6" strokeWidth={1.5} />, label: "Divisions", href: routes.ui.divisions },
  { icon: <MapPin className="size-6" strokeWidth={1.5} />, label: "Venues", href: routes.ui.venues },
  { icon: <Trophy className="size-6" strokeWidth={1.5} />, label: "Standings", href: routes.ui.standings },
  { icon: <GitFork className="size-6" strokeWidth={1.5} />, label: "Brackets", href: routes.ui.brackets },
];

// Tournament only: the event documents fans see, after Communications in Operations.
const TOURNAMENT_OPERATIONS_ITEMS: NavSection["items"] = [
  { icon: <FileText className="size-6" strokeWidth={1.5} />, label: "Docs & General Info", href: routes.ui.docsGeneralInfo },
];

// The sections for this org: a tournament gets its event pages after Schedule and Docs & General Info
// after Communications; a school's sidebar is unchanged.
const sectionsFor = (isTournament: boolean): NavSection[] =>
  isTournament
    ? NAV_SECTIONS.map((s) => {
        if (s.title === "Command") return { ...s, items: [...s.items, ...TOURNAMENT_COMMAND_ITEMS] };
        if (s.title !== "Operations") return s;
        const at = s.items.findIndex((i) => i.href === routes.ui.communications) + 1;
        return { ...s, items: [...s.items.slice(0, at), ...TOURNAMENT_OPERATIONS_ITEMS, ...s.items.slice(at)] };
      })
    : NAV_SECTIONS;

// The logo says which panel this is (162×46: the wordmark plus "SCHOOL" / "TOURNAMENT" under it);
// the plain 162×32 one shows until the org's type is known.
const LOGOS: Record<OrgKind, { src: string; alt: string }> = {
  school: { src: "/DDLogo-school.svg", alt: "Dime Dropper School" },
  tournament: { src: "/DDLogo-tournament.svg", alt: "Dime Dropper Tournament" },
};

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { savedSchool } = useSetup();
  const { org } = useAuth();
  const kind = orgKindOf(org);
  const logo = kind ? LOGOS[kind] : null;

  return (
    <SidebarFrame
      logo={
        logo ? (
          <Image src={logo.src} alt={logo.alt} width={162} height={46} className="shrink-0" priority />
        ) : (
          <Image src="/DDLogo.svg" alt="Dime Dropper" width={162} height={32} className="shrink-0" priority />
        )
      }
      sections={sectionsFor(kind === "tournament")}
      profileName={savedSchool?.name ?? org?.name ?? "Organization"}
      profileRole="Admin"
      profileImage={savedSchool?.logoUrl}
      open={open}
      onClose={onClose}
    />
  );
}
