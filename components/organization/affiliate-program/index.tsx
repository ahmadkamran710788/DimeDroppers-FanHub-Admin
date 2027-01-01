"use client";

import { routes } from "@/utils/routes";
import Loader from "@/components/common/loader";
import StatCard from "@/components/common/stat-card";
import StatGrid from "@/components/common/stat-grid";
import LoadProblem from "@/components/sponsor/load-problem";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import { STAT_TINTS } from "@/components/sponsor/affiliate-program/data";
import OrgMerchants from "@/components/organization/affiliate-program/merchants";
import SplitCard from "@/components/organization/affiliate-program/split-card";
import type { OrgMerchantOverview } from "@/utils/types/affiliate-program";

// The organization's part in the Affiliate Program (the backend's merchant program), read only: merchants add
// the organization to their offers directly, with no joining or approval. It shows the counts and the merchants
// (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §3). Since 9 Dec 2026 organizations get no share of the commission (split
// rule 1.2: 0%), so the share card shows only if a share comes back.
export default function OrgAffiliateProgram() {
  const program = useAffiliateGet<OrgMerchantOverview>(routes.api.orgMerchantProgram);
  const overview = program.view;

  return (
    <div className="flex flex-col gap-8 max-w-[1240px]">
      <div className="flex flex-col text-white">
        <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none">
          Affiliate Program
        </h2>
        <p className="mt-2 max-w-[900px] text-base leading-[26px] text-[#e5e5e5]">
          Local merchants reach your fans with offers. Fans who follow your organization get the offer when they pay
          with a card linked in the Fan Hub app. Merchants add your organization to their offers directly; there is
          nothing to approve.
        </p>
      </div>

      {program.loading ? (
        <Loader />
      ) : !overview ? (
        <LoadProblem message={`Couldn't load the Affiliate Program: ${program.error}`} onRetry={program.reload} />
      ) : (
        <>
          <StatGrid className="gap-5 sm:grid-cols-2">
            <StatCard
              label="Active merchants"
              value={String(overview.merchantCounts.active)}
              tint={STAT_TINTS[0]}
              caption="their offers reach your fans"
            />
            <StatCard
              label="All merchants"
              value={String(overview.merchantCounts.total)}
              tint={STAT_TINTS[1]}
              caption="including removed ones"
            />
          </StatGrid>
          {overview.share.orgSharePercent > 0 && <SplitCard split={overview.share} />}
          <OrgMerchants />
        </>
      )}
    </div>
  );
}
