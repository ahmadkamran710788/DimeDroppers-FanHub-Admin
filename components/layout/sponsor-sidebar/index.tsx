"use client";

import Image from "next/image";
import { routes } from "@/utils/routes";
import SidebarFrame, { type NavSection } from "@/components/layout/sidebar-frame";
import { BadgePercent, CreditCard, Heart, Image as ImageIcon, LayoutTemplate, MonitorCheck, Search, User } from "lucide-react";

// Pages without a route yet link to "#".
const NAV_SECTIONS: NavSection[] = [
  {
    title: "Brand",
    items: [
      { icon: <ImageIcon size={24} strokeWidth={2} absoluteStrokeWidth />, label: "Brand Assets", href: routes.ui.sponsor.brandAssets },
      { icon: <User size={24} strokeWidth={2} absoluteStrokeWidth />, label: "Sponsor Profile", href: routes.ui.sponsor.profile },
    ],
  },
  {
    title: "Sponsorship",
    items: [
      { icon: <Search size={24} strokeWidth={2} absoluteStrokeWidth />, label: "Sponsorships", href: routes.ui.sponsor.sponsorships },
      { icon: <Heart size={24} strokeWidth={2} absoluteStrokeWidth />, label: "Fundable Needs", href: routes.ui.sponsor.fundableNeeds },
      { icon: "/icons/nav/calendar.svg", label: "My Sponsorships", href: routes.ui.sponsor.mySponsorships },
      {
        icon: <MonitorCheck size={24} strokeWidth={2} absoluteStrokeWidth />,
        label: "Action Required",
        href: routes.ui.sponsor.brandPlacements,
        badge: "NEW",
      },
      { icon: <LayoutTemplate size={24} strokeWidth={2} absoluteStrokeWidth />, label: "Templates", href: routes.ui.sponsor.templates },
    ],
  },
  {
    title: "Affiliate",
    items: [
      {
        icon: <BadgePercent size={24} strokeWidth={2} absoluteStrokeWidth />,
        label: "Affiliate Program",
        href: routes.ui.sponsor.affiliateProgram,
      },
    ],
  },
  {
    title: "Account",
    collapsible: false,
    items: [
      { icon: <CreditCard size={24} strokeWidth={2} absoluteStrokeWidth />, label: "Billing Info", href: routes.ui.sponsor.billingInfo },
    ],
  },
];

interface SponsorSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function SponsorSidebar({ open, onClose }: SponsorSidebarProps) {
  return (
    <SidebarFrame
      logo={
        // One line in the admin logo's 162×32 box: the mark at the box height, the wordmark beside it.
        <div className="w-[162px] h-8 flex items-center gap-2 whitespace-nowrap">
          <Image src="/DSLogoMark.svg" alt="" width={32} height={32} className="shrink-0" />
          <span className="font-display font-black italic text-[19px] leading-none text-white">DIME SPONSORS</span>
        </div>
      }
      sections={NAV_SECTIONS}
      open={open}
      onClose={onClose}
    />
  );
}
