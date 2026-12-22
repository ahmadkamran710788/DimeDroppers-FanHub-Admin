"use client";

import { useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/layout/header";
import SetupGuard from "@/components/layout/setup-guard";
import Sidebar from "@/components/layout/sidebar";
import { routes } from "@/utils/routes";
import { SetupProvider } from "@/context/setup";
import { orgKindOf, useAuth } from "@/context/auth";
import { OrgChatProvider } from "@/context/org-chat";
import { SelectedEventProvider } from "@/context/selected-event";
import { TeamShopProvider } from "@/context/team-shop";

const PAGE_TITLES: Record<string, string> = {
  [routes.ui.profile]: "Organization Profile",
  [routes.ui.schedule]: "Schedule",
  [routes.ui.scorekeepers]: "Score Keepers",
  [routes.ui.videographers]: "Video Graphers",
  [routes.ui.scorekeeperRequests]: "Scorekeeper Requests",
  [routes.ui.videographerRequests]: "Videographer Requests",
  [routes.ui.moderation]: "Moderation",
  [routes.ui.importSchedule]: "Schedule",
  [routes.ui.externalLinks]: "External Links",
  [routes.ui.inventory]: "Inventory",
  [routes.ui.teams]: "Teams",
  [routes.ui.addTeam]: "Teams",
  [routes.ui.buyTickets]: "Buy Tickets",
  [routes.ui.fundraising]: "Fundraising",
  [routes.ui.commandCenter]: "Command Center",
  [routes.ui.divisions]: "Divisions",
  [routes.ui.venues]: "Venues",
  [routes.ui.standings]: "Standings",
  [routes.ui.brackets]: "Brackets",
  [routes.ui.createFundraisingCampaign]: "Fundraising",
  [routes.ui.engagement]: "Engagement",
  [routes.ui.media]: "Media",
  [routes.ui.digitalCollectibles]: "Digital Collectibles",
  [routes.ui.teamShop]: "Team Shop",
  [routes.ui.recognition]: "Recognition & Fan Wall",
  [routes.ui.addRecognition]: "Recognition & Fan Wall",
  [routes.ui.sponsors]: "Sponsors",
  [routes.ui.helpCenter]: "Help Center",
  [routes.ui.billingInfo]: "Account",
  [routes.ui.communications]: "Communications",
  [routes.ui.docsGeneralInfo]: "Docs & General Info",
  [routes.ui.inbox]: "Inbox",
  [routes.ui.fanhubAi]: "FanHub AI",
  [routes.ui.addSponsor]: "Sponsors",
  [routes.ui.sponsorAddOns]: "Sponsors",
  [routes.ui.sponsorAiAgent]: "Sponsor AI Agent",
  [routes.ui.sponsorMessages]: "Sponsor Messages",
  [routes.ui.fundableNeeds]: "Fundable Needs",
  [routes.ui.virtualCards]: "Virtual Cards",
  [routes.ui.affiliateProgram]: "Affiliate Program",
};

// The page background, painted by the scrolling <main> itself so it also shows under the 8px scrollbar strip on
// the right, as in Figma (a child of <main> can't paint there). "local" makes it scroll with the page, and its
// box is the page (W x H: main's width beside the scrollbar, by the full scroll height). Two layers, top first:
//
// 1. Figma "image 18", on every admin page: the glow stretched over 1249x1613 from the top of the page (behind
//    the 80px top bar, so 80px up) and 1px right of the sidebar, with a 72px blur and 30% opacity. Both are baked
//    into page-glow-blurred.webp, which is that 1249x1613 picture plus 216px of blur fade on every side. The
//    picture is W + 57px wide (1249px at Figma's 1440px, where W is 1192px), so the file is 1681/1249 of that,
//    and 50% + 30.5px puts the picture's left edge 1px in; vertically it starts 80 + 216px up.
// 2. Figma's frame fill, a purple glow rising from below the page's bottom-left corner: centred at x 240, y 2175
//    of the 1440x2008 frame, 800x1673, 35% -> 17.5% -> 0. Figma scales it with the frame, which is the page box
//    plus the 80px top bar and the 240px sidebar + 8px scrollbar, so its box is 1.1111W + 275.556px by
//    1.666634H + 133.33px at (-0.388889W - 336.444px, 0.25H - 60px), written as background-position percentages.
const PAGE_BACKGROUND: CSSProperties = {
  backgroundImage:
    "url(/images/page-glow-blurred.webp), radial-gradient(closest-side, rgba(115, 51, 191, 0.35) 0%, rgba(57, 26, 96, 0.175) 50%, rgba(0, 0, 0, 0) 100%)",
  backgroundSize: "calc(134.588% + 76.715px) 2045px, calc(111.1111% + 275.556px) calc(166.6634% + 133.33px)",
  backgroundPosition: "calc(50% + 30.5px) -296px, calc(350% + 628px) calc(-37.5016% - 110px)",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "local",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  // The Command Center's top bar says whose dashboard it is (Figma "School Dashboard").
  const { org } = useAuth();
  const dashboardTitle = orgKindOf(org) === "tournament" ? "Tournament Dashboard" : "School Dashboard";
  // Detail pages (e.g. /teams/team-3) take the title of their parent section.
  const title =
    (pathname === routes.ui.commandCenter ? dashboardTitle : PAGE_TITLES[pathname]) ??
    Object.entries(PAGE_TITLES).find(([path]) =>
      pathname.startsWith(`${path}/`),
    )?.[1] ??
    "Schedule";

  // The setup wizard sits in this group too but is full-screen: its own (setup) layout draws it.
  if (pathname.startsWith(routes.ui.setupWizard.base)) return children;

  return (
    <SetupProvider>
      {/* Until the setup form is saved, every admin page sends back to it. */}
      <SetupGuard require="complete">
        <TeamShopProvider>
          <OrgChatProvider>
            <SelectedEventProvider>
            <div className="flex h-screen bg-black overflow-hidden">
              <Sidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
              />
              <div className="relative flex flex-col flex-1 overflow-hidden">
                <Header
                  title={title}
                  onMenuClick={() => setSidebarOpen(true)}
                />
                {/* Redesign "Content": the page 40px from every side (on the right 32px + the 8px scrollbar, see
                    .content-scroll). The inner box fills the scroll area (so a page's
                    h-full still works) and grows with the page, carrying the background glow with it. */}
                <main
                  className="content-scroll relative z-10 flex-1 overflow-y-auto flex flex-col"
                  style={PAGE_BACKGROUND}
                >
                  <div className="relative isolate flex-1 px-4 py-4 lg:pl-10 lg:pr-8 lg:py-10">
                    {children}
                  </div>
                </main>
              </div>
            </div>
            </SelectedEventProvider>
          </OrgChatProvider>
        </TeamShopProvider>
      </SetupGuard>
    </SetupProvider>
  );
}
