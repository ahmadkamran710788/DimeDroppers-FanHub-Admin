"use client";

import { useState } from "react";
import StatCard, { type Stat } from "@/components/common/stat-card";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { monthLabel, STAT_TINTS } from "@/components/sponsor/merchant-program/data";
import { useMerchantProgram } from "@/components/sponsor/merchant-program/use-merchant-program";
import HowItWorks from "@/components/sponsor/merchant-program/how-it-works";
import LinkedOrgs from "@/components/sponsor/merchant-program/linked-orgs";
import QrPanel from "@/components/sponsor/merchant-program/qr-panel";
import Receipts from "@/components/sponsor/merchant-program/receipts";
import PayDime from "@/components/sponsor/merchant-program/pay-dime";
import PaymentHistory from "@/components/sponsor/merchant-program/payment-history";

// Sponsor Merchant Program: the merchant links organizations, shows each one's QR code at the counter, checks
// the receipts members upload, and pays Dime the month's giveback in one payment. On mock data (see
// use-merchant-program) until its API exists.
export default function MerchantProgram() {
  const program = useMerchantProgram();
  const { orgs, stats } = program;
  // The organization whose QR code is shown; the first one when none is picked or the picked one is unlinked.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = orgs.find((org) => org.id === selectedId) ?? orgs[0] ?? null;
  const month = monthLabel(program.period, true);

  const statCards: Stat[] = [
    {
      label: "Linked organizations",
      value: String(stats.orgCount),
      tint: STAT_TINTS[0],
      caption: "each with its own QR code",
    },
    {
      label: `Receipts · ${month}`,
      value: String(stats.receiptCount),
      tint: STAT_TINTS[1],
      caption: `${stats.reviewCount} waiting for your review`,
    },
    {
      label: "Member sales",
      value: formatCents(stats.salesCents),
      tint: STAT_TINTS[2],
      caption: "from verified receipts",
    },
    {
      label: "Due to Dime",
      value: formatCents(stats.dueCents),
      tint: STAT_TINTS[3],
      caption: `giveback for ${month}`,
    },
  ];

  return (
    // Spacing and title sizes follow the other sponsor pages (Fundable Needs).
    <div className="flex flex-col gap-8 max-w-[1240px]">
      <div className="flex flex-col">
        <h2 className="font-display font-extrabold text-[32px] sm:text-[40px] lg:text-[56px] lg:leading-[68px] uppercase leading-none">
          MERCHANT PROGRAM
        </h2>
        <p className="mt-2 max-w-[900px] text-base leading-[26px] text-[#e5e5e5]">
          Give back when families from an organization shop with you. They scan your QR code, upload their receipt,
          and you pay the giveback through Dime.
        </p>
      </div>

      <HowItWorks />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <LinkedOrgs
          orgs={orgs}
          selectedId={selected?.id ?? null}
          onSelect={setSelectedId}
          candidates={program.candidates}
          onLink={(candidateId, ratePercent) => {
            const linked = program.link(candidateId, ratePercent);
            if (linked) setSelectedId(linked);
          }}
          month={month}
        />
        {selected && <QrPanel key={selected.id} org={selected} onUnlink={() => program.unlink(selected.id)} />}
      </div>

      <Receipts receipts={program.receipts} onSetStatus={program.setStatus} />

      <div className="flex flex-wrap items-stretch gap-6">
        <PayDime
          period={program.period}
          dueOn={program.dueOn}
          paidOn={program.paidOn}
          dueCents={stats.dueCents}
          orgs={orgs}
          onPay={program.pay}
        />
        <PaymentHistory payments={program.history} />
      </div>
    </div>
  );
}
