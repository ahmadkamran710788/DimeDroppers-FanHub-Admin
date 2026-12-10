"use client";

import Image from "next/image";
import { routes } from "@/utils/routes";
import SidebarFrame, { type NavSection } from "@/components/layout/sidebar-frame";
import { useSponsorAccount } from "@/components/sponsor/use-sponsor-account";
import { BadgePercent, CreditCard, Heart, Image as ImageIcon, MonitorCheck, Search } from "lucide-react";

// Pages without a route yet link to "#".
const NAV_SECTIONS: NavSection[] = [
  {
    title: "Brand",
    items: [
      { icon: <ImageIcon className="size-6" strokeWidth={1.5} />, label: "Brand Assets", href: routes.ui.sponsor.brandAssets },
      { icon: "/icons/icon-user.svg", label: "Sponsor Profile", href: routes.ui.sponsor.profile },
    ],
  },
  {
    title: "Sponsorship",
    items: [
      { icon: <Search className="size-6" strokeWidth={1.5} />, label: "Sponsorships", href: routes.ui.sponsor.sponsorships },
      { icon: <Heart className="size-6" strokeWidth={1.5} />, label: "Fundable Needs", href: routes.ui.sponsor.fundableNeeds },
      { icon: "/icons/icon-calendar.svg", label: "My Sponsorships", href: routes.ui.sponsor.mySponsorships },
      {
        icon: <MonitorCheck className="size-6" strokeWidth={1.5} />,
        label: "Action Required",
        href: routes.ui.sponsor.brandPlacements,
        badge: "NEW",
      },
    ],
  },
  {
    title: "Affiliate",
    items: [
      {
        icon: <BadgePercent className="size-6" strokeWidth={1.5} />,
        label: "Affiliate Program",
        href: routes.ui.sponsor.affiliateProgram,
      },
    ],
  },
  {
    title: "Account",
    items: [
      { icon: <CreditCard className="size-6" strokeWidth={1.5} />, label: "Billing Info", href: routes.ui.sponsor.billingInfo },
    ],
  },
];

interface SponsorSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function SponsorSidebar({ open, onClose }: SponsorSidebarProps) {
  const account = useSponsorAccount();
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
      profileName={account?.displayName ?? "Sponsor"}
      profileRole="Sponsor"
      profileImage={account?.logoUrl}
      open={open}
      onClose={onClose}
    />
  );
}
