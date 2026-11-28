"use client";

import { useMemo, useState } from "react";
import { toIsoDate } from "@/utils/helper";
import {
  SAMPLE_DUE_ON,
  SAMPLE_LINKED_ORGS,
  SAMPLE_NEARBY_ORGS,
  SAMPLE_PAYMENTS,
  SAMPLE_PERIOD,
  SAMPLE_RECEIPTS,
} from "@/components/sponsor/merchant-program/data";
import type { MerchantOrg, MerchantReceipt, ReceiptStatus } from "@/utils/types/merchant-program";

// A linked organization with this month's numbers: its receipts, and the sales and giveback of the verified ones.
export interface LinkedOrg extends MerchantOrg {
  receiptCount: number;
  salesCents: number;
  givebackCents: number;
}

// A receipt with its organization and what it gives back at that organization's rate.
export interface PricedReceipt extends MerchantReceipt {
  org: MerchantOrg;
  givebackCents: number;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

// The merchant's program for this month: linked organizations, members' receipts and the giveback due to Dime.
// Everything is mock data kept in memory (it resets on reload) until the merchant program API exists; this hook
// is the only place that changes then.
export function useMerchantProgram() {
  const [linked, setLinked] = useState<MerchantOrg[]>(SAMPLE_LINKED_ORGS);
  // Receipts the merchant has verified or rejected here, by id.
  const [statuses, setStatuses] = useState<Record<string, ReceiptStatus>>({});
  // The day this month's giveback was paid; null while it's due.
  const [paidOn, setPaidOn] = useState<string | null>(null);

  // Only linked organizations' receipts: unlinking one takes its receipts off the page.
  const receipts = useMemo<PricedReceipt[]>(() => {
    const orgById = new Map(linked.map((org) => [org.id, org]));
    return SAMPLE_RECEIPTS.flatMap((receipt) => {
      const org = orgById.get(receipt.orgId);
      if (!org) return [];
      const status = statuses[receipt.id] ?? receipt.status;
      return [{ ...receipt, status, org, givebackCents: Math.round((receipt.totalCents * org.ratePercent) / 100) }];
    });
  }, [linked, statuses]);

  const orgs = useMemo<LinkedOrg[]>(
    () =>
      linked.map((org) => {
        const own = receipts.filter((r) => r.orgId === org.id);
        const verified = own.filter((r) => r.status === "VERIFIED");
        return {
          ...org,
          receiptCount: own.length,
          salesCents: sum(verified.map((r) => r.totalCents)),
          givebackCents: sum(verified.map((r) => r.givebackCents)),
        };
      }),
    [linked, receipts]
  );

  const stats = {
    orgCount: orgs.length,
    receiptCount: receipts.length,
    reviewCount: receipts.filter((r) => r.status === "REVIEW").length,
    salesCents: sum(orgs.map((o) => o.salesCents)),
    dueCents: sum(orgs.map((o) => o.givebackCents)),
  };

  // Nearby organizations that aren't linked yet.
  const candidates = SAMPLE_NEARBY_ORGS.filter((c) => !linked.some((org) => org.id === c.id));

  // Links a nearby organization at a giveback rate; answers its id, or null when it isn't nearby.
  function link(candidateId: string, ratePercent: number): string | null {
    const candidate = SAMPLE_NEARBY_ORGS.find((c) => c.id === candidateId);
    if (!candidate) return null;
    setLinked((current) => (current.some((org) => org.id === candidateId) ? current : [...current, { ...candidate, ratePercent }]));
    return candidate.id;
  }

  function unlink(orgId: string) {
    setLinked((current) => current.filter((org) => org.id !== orgId));
  }

  // Verifies or rejects a receipt. As in the design, a change after paying opens the month's amount again.
  function setStatus(receiptId: string, status: ReceiptStatus) {
    setStatuses((current) => ({ ...current, [receiptId]: status }));
    setPaidOn(null);
  }

  // Marks this month paid. No money moves until the API exists; then this takes the chosen payment method.
  function pay() {
    setPaidOn(toIsoDate(new Date()));
  }

  return {
    period: SAMPLE_PERIOD,
    dueOn: SAMPLE_DUE_ON,
    paidOn,
    orgs,
    candidates,
    receipts,
    stats,
    history: SAMPLE_PAYMENTS,
    link,
    unlink,
    setStatus,
    pay,
  };
}
