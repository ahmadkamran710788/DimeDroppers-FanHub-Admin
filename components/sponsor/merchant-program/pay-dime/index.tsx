"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import Button from "@/components/common/button";
import Select from "@/components/common/select";
import { formatCents } from "@/components/sponsor/sponsor-api";
import { usePaymentMethods } from "@/components/sponsor/payment-methods/use-payment-methods";
import { FIELD, HINT, HINT_LINK, PRIMARY_BUTTON, SECTION_LABEL } from "@/components/sponsor/styles";
import { dayLabel, monthLabel } from "@/components/sponsor/merchant-program/data";
import type { LinkedOrg } from "@/components/sponsor/merchant-program/use-merchant-program";

interface PayDimeProps {
  // yyyy-mm.
  period: string;
  dueOn: string;
  // The day it was paid; null while it's due.
  paidOn: string | null;
  dueCents: number;
  // Each organization's share of the amount.
  orgs: LinkedOrg[];
  onPay: () => void;
}

const BADGE = "text-xs font-bold tracking-[1px] px-2.5 py-1.5 rounded-full whitespace-nowrap";

// This month's giveback to Dime, split by organization, and the button that pays it. "Pay with" lists the
// sponsor's real saved payment methods; paying only marks the month paid until the merchant program API exists.
export default function PayDime({ period, dueOn, paidOn, dueCents, orgs, onPay }: PayDimeProps) {
  const { methods, loading } = usePaymentMethods();
  const usable = (methods ?? []).filter((m) => m.isUsable);
  const [picked, setPicked] = useState("");
  // The picked method while it's still saved, else the default one.
  const methodId = usable.some((m) => m.id === picked)
    ? picked
    : ((usable.find((m) => m.isDefault) ?? usable[0])?.id ?? "");
  const paid = paidOn !== null;
  const noMethod = !loading && usable.length === 0;

  function pay() {
    onPay();
    toast.success(`${monthLabel(period, true)} giveback marked paid. This is sample data, so nothing was charged.`);
  }

  return (
    <section
      aria-label="Pay Dime"
      className="flex-[1.3_1_420px] min-w-0 bg-[#17151f] border border-[#4a3f7a] rounded-[14px] p-6 flex flex-col gap-3.5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className={SECTION_LABEL}>{monthLabel(period).toUpperCase()} GIVEBACK</div>
          <div className="font-display font-extrabold text-[52px] leading-none">{formatCents(dueCents)}</div>
        </div>
        <span className={cn(BADGE, paid ? "bg-[#1d3a1e] text-[#a3e3a5]" : "bg-[#3d2a12] text-[#ffc999]")}>
          {paid ? `PAID · ${dayLabel(paidOn).toUpperCase()}` : `DUE ${dayLabel(dueOn).toUpperCase()}`}
        </span>
      </div>

      {orgs.map((org) => (
        <div key={org.id} className="flex justify-between gap-3 py-2 border-t border-[#2c2547] text-[15px]">
          <span className="text-[#d4d4d4]">
            {org.name} · {org.ratePercent}% of {formatCents(org.salesCents)}
          </span>
          <span className="font-bold">{formatCents(org.givebackCents)}</span>
        </div>
      ))}

      <p className="text-sm text-[#bdbdbd]">
        Dime sends each organization its share within 3 business days of your payment. Receipts still in review roll
        into the next month.
      </p>

      <div className="mt-auto flex flex-wrap items-end gap-3">
        <Select
          label="Pay with"
          name="merchant-pay-method"
          value={methodId}
          onChange={(e) => setPicked(e.target.value)}
          options={usable.map((m) => ({ label: m.label, value: m.id }))}
          placeholder={loading ? "Loading payment methods…" : "No payment method"}
          disabled={loading || noMethod || paid}
          variant="dark"
          className="flex-[1_1_220px] min-w-0"
          labelClassName="text-sm text-[#c4c4c4]"
          selectClassName={cn(FIELD, "h-12 px-3 text-[15px]")}
        />
        <Button
          label={paid ? "Paid" : `Pay ${formatCents(dueCents)}`}
          onClick={pay}
          disabled={paid || !methodId || dueCents === 0}
          className={cn(
            "h-12 min-w-0 px-[22px] rounded-[12px] text-base font-bold",
            paid ? "bg-[#1d3a1e] text-[#a3e3a5] disabled:opacity-100 disabled:cursor-default" : PRIMARY_BUTTON
          )}
        />
      </div>
      {noMethod && !paid && (
        <p className={HINT}>
          Add a card or bank account in{" "}
          <Link href={routes.ui.sponsor.billingInfo} className={HINT_LINK}>
            Billing Info
          </Link>{" "}
          to pay.
        </p>
      )}
    </section>
  );
}
