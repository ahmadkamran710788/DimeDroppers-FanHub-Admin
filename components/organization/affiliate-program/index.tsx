"use client";

import { useState } from "react";
import { routes } from "@/utils/routes";
import Loader from "@/components/common/loader";
import StatCard from "@/components/common/stat-card";
import Tabs from "@/components/common/tabs";
import LoadProblem from "@/components/sponsor/load-problem";
import { useAffiliateGet } from "@/components/sponsor/affiliate-program/use-affiliate-get";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { STAT_TINTS } from "@/components/sponsor/affiliate-program/data";
import OrgJoin from "@/components/organization/affiliate-program/join";
import OrgMerchants from "@/components/organization/affiliate-program/merchants";
import OrgSettings from "@/components/organization/affiliate-program/settings";
import TermsDialog from "@/components/organization/affiliate-program/terms-dialog";
import { PARTICIPATION_TONE } from "@/components/organization/affiliate-program/data";
import type { OrgMerchantOverview } from "@/utils/types/affiliate-program";

const TABS = ["Merchants", "Settings"] as const;
type Tab = (typeof TABS)[number];

// The organization's part in the Affiliate Program (the backend's merchant program): taking part with the
// terms and split, then the merchants linked to it and its settings (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2).
export default function OrgAffiliateProgram() {
  const program = useAffiliateGet<OrgMerchantOverview>(routes.api.orgMerchantProgram);
  const [tab, setTab] = useState<Tab>("Merchants");
  const [readingTerms, setReadingTerms] = useState(false);
  const overview = program.view;
  const replace = (next: OrgMerchantOverview) => program.setView(() => next);

  return (
    <div className="flex flex-col gap-8 max-w-[1240px]">
      <div className="flex flex-col text-white">
        <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none">
          Affiliate Program
        </h2>
        <p className="mt-2 max-w-[900px] text-base leading-[26px] text-[#e5e5e5]">
          Local merchants reach your fans with offers. Your organization receives a share of the commission they pay
          on approved receipts.
        </p>
      </div>

      {program.loading ? (
        <Loader />
      ) : !overview ? (
        <LoadProblem message={`Couldn't load the Affiliate Program: ${program.error}`} onRetry={program.reload} />
      ) : !overview.joined ? (
        <OrgJoin overview={overview} onJoined={replace} />
      ) : (
        <>
          {overview.participation && (
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge
                label={overview.participation.statusLabel}
                tone={PARTICIPATION_TONE[overview.participation.status]}
                className="text-sm"
              />
              <span className="text-[15px] text-[#bdbdbd]">{overview.participation.approvalModeLabel}</span>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-3">
            <StatCard
              label="Waiting for you"
              value={String(overview.merchantCounts.pending)}
              tint={STAT_TINTS[3]}
              caption="merchant requests"
            />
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
              caption="including past links"
            />
          </div>

          <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ Merchants: overview.merchantCounts.pending }} />
          <div role="tabpanel" hidden={tab !== "Merchants"}>
            <OrgMerchants onChanged={program.reload} />
          </div>
          <div role="tabpanel" hidden={tab !== "Settings"}>
            <OrgSettings overview={overview} onSaved={replace} onReadTerms={() => setReadingTerms(true)} />
          </div>

          <TermsDialog
            mode={overview.terms.needsAcceptance ? "accept" : "view"}
            isOpen={overview.terms.needsAcceptance || readingTerms}
            onClose={() => setReadingTerms(false)}
            onAccepted={(next) => {
              replace(next);
              setReadingTerms(false);
            }}
            onStale={program.reload}
          />
        </>
      )}
    </div>
  );
}
