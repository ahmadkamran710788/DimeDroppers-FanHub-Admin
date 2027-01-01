"use client";

import { useEffect, useState } from "react";
import { routes } from "@/utils/routes";
import StatCard, { type Stat } from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import { formatCents, sponsorRequest } from "@/components/sponsor/sponsor-api";
import { useAffiliateProgram } from "@/context/affiliate-program";
import BusinessDetails from "@/components/sponsor/affiliate-program/overview/business-details";
import SetupChecklist from "@/components/sponsor/affiliate-program/overview/setup-checklist";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import { STAT_TINTS } from "@/components/sponsor/affiliate-program/data";
import type {
  CardPurchasePage,
  CountedPage,
  MerchantAssociationStatus,
  MerchantLocationList,
  MerchantOrganizationRow,
  Offer,
  OfferStatus,
} from "@/utils/types/affiliate-program";

interface Numbers {
  activeOrganizations?: number;
  liveOffers?: number;
  cardPurchases?: number;
}

// Overview tab: the setup checklist (for every merchant, done or not), the program's numbers, and the business
// details with the agreement. The balance and automatic payment come from the program context's billing (shared
// with the notice above the tabs).
export default function AffiliateOverview() {
  const { overview, billing, billingLoading } = useAffiliateProgram();
  // null until the counts have loaded (each one stays undefined when its request failed).
  const [numbers, setNumbers] = useState<Numbers | null>(null);
  // The stores that take part, for the checklist's merchant ID step.
  const activeStores = useAffiliateGet<MerchantLocationList>(routes.api.merchantLocations, {
    status: "active",
    page: 1,
    limit: 100,
  });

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
      sponsorRequest<CardPurchasePage>("GET", routes.api.merchantCardPurchases, { params: { page: 1, limit: 1 } }),
    ]).then(([links, offers, purchases]) => {
      if (cancelled) return;
      setNumbers({
        activeOrganizations: links.view ? links.view.counts.ACTIVE ?? 0 : undefined,
        liveOffers: offers.view ? offers.view.counts.PUBLISHED ?? 0 : undefined,
        cardPurchases: purchases.view?.summary?.purchaseCount,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!overview) return null;
  const counts = overview.locationCounts;
  const balance = billing?.balance;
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
      value: known(numbers?.activeOrganizations),
      tint: STAT_TINTS[1],
      caption: "active links",
    },
    {
      label: "Live offers",
      value: known(numbers?.liveOffers),
      tint: STAT_TINTS[2],
      caption: "fans can use them now",
    },
    {
      label: "Card purchases",
      value: known(numbers?.cardPurchases),
      tint: STAT_TINTS[3],
      caption: "made with linked cards at your stores",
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
      <SetupChecklist
        overview={overview}
        billing={billing}
        activeStores={activeStores.view?.items}
        liveOffers={numbers?.liveOffers}
        loading={billingLoading || activeStores.loading || numbers === null}
      />
      <StatGrid className="gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </StatGrid>
      <BusinessDetails overview={overview} />
    </div>
  );
}
