"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Header from "@/components/layout/header";
import SetupGuard from "@/components/layout/setup-guard";
import Sidebar from "@/components/layout/sidebar";
import { routes } from "@/utils/routes";
import { SetupProvider } from "@/context/setup";
import { OrgChatProvider } from "@/context/org-chat";
import { SelectedEventProvider } from "@/context/selected-event";
import { TeamShopProvider } from "@/context/team-shop";

const PAGE_TITLES: Record<string, string> = {
  [routes.ui.profile]: "Organization Profile",
  [routes.ui.schedule]: "Schedule",
  [routes.ui.scorekeepers]: "Score Keepers",
  [routes.ui.videographers]: "Video Graphers",
  [routes.ui.scorekeeperRequests]: "Scorekeeper Requests",
  [routes.ui.videographerRequests]: "Video Grapher Requests",
  [routes.ui.importSchedule]: "Schedule",
  [routes.ui.externalLinks]: "Organization Settings",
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

// Figma's frame fill, a purple glow rising from below the page's bottom-left corner: centred at x 240, y 2175 of
// the 1440x2008 frame, 800x1673, 35% -> 17.5% -> 0. Figma scales it with the frame, so it is laid out from the
// page box (W x H): the frame is that box plus the 80px top bar above and the 240px sidebar + 8px scrollbar
// beside it, which puts the centre at (W/6 - 198.67px, 1.08332H + 6.67px) and the radii at 5W/9 + 137.78px and
// 0.83332H + 66.67px. (Chrome won't take % + px sizes inside radial-gradient(), so the ellipse fills its own box.)
const PAGE_GLOW: CSSProperties = {
  left: "calc(-38.8889% - 336.444px)",
  top: "calc(25% - 60px)",
  width: "calc(111.1111% + 275.556px)",
  height: "calc(166.6634% + 133.33px)",
  backgroundImage:
    "radial-gradient(closest-side, rgba(115, 51, 191, 0.35) 0%, rgba(57, 26, 96, 0.175) 50%, rgba(0, 0, 0, 0) 100%)",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  // Detail pages (e.g. /teams/team-3) take the title of their parent section.
  const title =
    PAGE_TITLES[pathname] ??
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
                {/* Redesign "Content": the page 36px from the sidebar, 40px from the right (32px + the 8px scrollbar, see
                    .content-scroll) and top, 48px above the bottom. The inner box fills the scroll area (so a page's
                    h-full still works) and grows with the page, carrying the background glow with it. */}
                <main className="content-scroll relative z-10 flex-1 overflow-y-auto flex flex-col">
                  <div className="relative isolate flex-1 px-4 py-4 lg:pl-9 lg:pr-8 lg:pt-10 lg:pb-12">
                    {/* Figma "image 18", on every admin page: the glow stretched over 1249x1613 from the top of the
                        page (behind the 80px top bar, so 80px above this box) and 1px right of the sidebar, with a
                        72px blur. Its 30% opacity is already in the file (every pixel is 30% alpha), so none is added here. It scrolls with the page. 100% + 57px is 1249px at Figma's 1440px width
                        (this box is 1192px there, beside the 8px scrollbar). */}
                    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
                      {/* Under it, the frame's own purple glow (PAGE_GLOW). */}
                      <div className="absolute" style={PAGE_GLOW} />
                      <Image
                        src="/images/page-glow.png"
                        alt=""
                        width={1024}
                        height={681}
                        className="absolute left-px -top-20 w-[calc(100%+57px)] max-w-none h-[1613px] blur-[72px] transform-gpu select-none"
                      />
                    </div>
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
