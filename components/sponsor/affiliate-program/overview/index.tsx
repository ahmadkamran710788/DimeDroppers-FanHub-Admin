"use client";

import { useEffect, useState } from "react";
import { routes } from "@/utils/routes";
import StatCard, { type Stat } from "@/components/common/stat-card";
import { formatCents, sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import HowItWorks from "@/components/sponsor/affiliate-program/how-it-works";
import BusinessDetails from "@/components/sponsor/affiliate-program/overview/business-details";
import { STAT_TINTS } from "@/components/sponsor/affiliate-program/data";
import type {
  CountedPage,
  MerchantAssociationStatus,
  MerchantBilling,
  MerchantOrganizationRow,
  Offer,
  OfferStatus,
} from "@/utils/types/affiliate-program";

interface Numbers {
  activeOrganizations?: number;
  liveOffers?: number;
  billing?: MerchantBilling;
}

// Overview tab: how it works, the program's numbers, and the business details with the agreement.
export default function AffiliateOverview() {
  const { overview, toReview } = useAffiliateProgram();
  const [numbers, setNumbers] = useState<Numbers>({});

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      sponsorRequest<CountedPage<MerchantOrganizationRow, MerchantAssociationStatus>>(
        "GET",
        routes.api.merchantAssociations,
        { params: { page: 1, limit: 1 } }
      ),
      sponsorRequest<CountedPage<Offer, OfferStatus>>("GET", routes.api.merchantOffers, {
        params: { page: 1, limit: 1 },
      }),
      sponsorRequest<MerchantBilling>("GET", routes.api.merchantBilling),
    ]).then(([links, offers, billing]) => {
      if (cancelled) return;
      setNumbers({
        activeOrganizations: links.view ? links.view.counts.ACTIVE ?? 0 : undefined,
        liveOffers: offers.view ? offers.view.counts.PUBLISHED ?? 0 : undefined,
        billing: billing.view,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!overview) return null;
  const counts = overview.locationCounts;
  const balance = numbers.billing?.balance;
  const known = (n: number | undefined | null) => (n === undefined || n === null ? "—" : String(n));

  const stats: Stat[] = [
    {
      label: "Stores taking part",
      value: `${counts.active} of ${counts.total}`,
      tint: STAT_TINTS[0],
      caption: "switch stores on in Stores",
    },
    {
      label: "Organizations",
      value: known(numbers.activeOrganizations),
      tint: STAT_TINTS[1],
      caption: "active links",
    },
    {
      label: "Live offers",
      value: known(numbers.liveOffers),
      tint: STAT_TINTS[2],
      caption: "fans can use them now",
    },
    {
      label: "Receipts to review",
      value: known(toReview),
      tint: STAT_TINTS[3],
      caption: "waiting for your decision",
    },
    {
      label: "Balance due",
      value: balance ? formatCents(balance.openCents) : "—",
      tint: STAT_TINTS[4],
      caption: balance?.overdueCents ? `${formatCents(balance.overdueCents)} overdue` : "commission invoices",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <HowItWorks />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>
      <BusinessDetails overview={overview} />
    </div>
  );
}
