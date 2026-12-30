"use client";

import { useState } from "react";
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
            {/* Figma's frame fill on every admin page, under the sidebar and the top bar too. */}
            <div className="flex h-screen bg-[linear-gradient(90deg,#06080e_0%,#000000_100%)] overflow-hidden">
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
                    h-full still works) and grows with the page. */}
                <main className="content-scroll relative z-10 flex-1 overflow-y-auto flex flex-col">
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
