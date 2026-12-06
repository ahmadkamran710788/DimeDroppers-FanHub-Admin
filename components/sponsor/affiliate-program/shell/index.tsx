"use client";

import { usePathname, useRouter } from "next/navigation";
import Loader from "@/components/common/loader";
import Tabs from "@/components/common/tabs";
import LoadProblem from "@/components/sponsor/load-problem";
import { useAffiliateProgram } from "@/context/affiliate-program";
import AgreementDialog from "@/components/sponsor/affiliate-program/agreement-dialog";
import JoinProgram from "@/components/sponsor/affiliate-program/join";
import ProgramBanner from "@/components/sponsor/affiliate-program/program-banner";
import BillingNotice from "@/components/sponsor/affiliate-program/billing-notice";
import { TABS, tabOf, type AffiliateTab } from "@/components/sponsor/affiliate-program/data";

const TAB_LABELS = TABS.map((tab) => tab.label);

// The Affiliate Program's frame around every tab: the title, then the Join screen until the sponsor joins;
// after that the status banner, the billing notice (hold, automatic payment missing) on every tab but Billing,
// the "agreement updated" dialog when needed, and the tab bar.
export default function AffiliateShell({ children }: { children: React.ReactNode }) {
  const { overview, loading, error, reload, toReview, billing } = useAffiliateProgram();
  const pathname = usePathname();
  const router = useRouter();
  const tab = tabOf(pathname);

  const open = (tab: AffiliateTab) => {
    const href = TABS.find((t) => t.label === tab)?.href;
    if (href) router.push(href);
  };

  return (
    // Spacing and title sizes follow the other sponsor pages (Fundable Needs).
    <div className="flex flex-col gap-8 max-w-[1240px]">
      <div className="flex flex-col">
        <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none">
          AFFILIATE PROGRAM
        </h2>
        <p className="mt-2 max-w-[900px] text-base leading-[26px] text-[#e5e5e5]">
          Reach the fans of schools and teams near you. They scan your offer&apos;s QR code at the counter and upload
          their receipt, and you pay a commission only on the receipts you approve.
        </p>
      </div>

      {loading ? (
        <Loader />
      ) : !overview ? (
        <LoadProblem message={`Couldn't load the Affiliate Program: ${error}`} onRetry={reload} />
      ) : !overview.joined ? (
        <JoinProgram />
      ) : (
        <>
          {overview.program && <ProgramBanner program={overview.program} />}
          {overview.program && billing && tab !== "Billing" && (
            <BillingNotice billing={billing} program={overview.program} />
          )}
          <AgreementDialog mode="accept" isOpen={overview.agreement.needsAcceptance} />
          <div className="overflow-x-auto -mx-1 px-1">
            <Tabs
              tabs={TAB_LABELS}
              active={tab}
              onChange={open}
              counts={toReview ? { Receipts: toReview } : undefined}
              className="min-w-max"
            />
          </div>
          {children}
        </>
      )}
    </div>
  );
}
