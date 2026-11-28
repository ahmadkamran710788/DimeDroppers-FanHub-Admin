"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import { CARD, SECTION_TITLE } from "@/components/sponsor/styles";
import LinkOrgForm from "@/components/sponsor/merchant-program/linked-orgs/link-org-form";
import OrgCard from "@/components/sponsor/merchant-program/linked-orgs/org-card";
import type { LinkedOrg } from "@/components/sponsor/merchant-program/use-merchant-program";
import type { MerchantCandidate } from "@/utils/types/merchant-program";

interface LinkedOrgsProps {
  orgs: LinkedOrg[];
  // The organization whose QR code is shown.
  selectedId: string | null;
  onSelect: (orgId: string) => void;
  candidates: MerchantCandidate[];
  onLink: (candidateId: string, ratePercent: number) => void;
  // "November".
  month: string;
}

// The organizations the merchant gives back to, and the form that links another.
export default function LinkedOrgs({ orgs, selectedId, onSelect, candidates, onLink, month }: LinkedOrgsProps) {
  const [linking, setLinking] = useState(false);

  return (
    <section aria-label="Linked organizations" className="flex-[1_1_380px] min-w-0 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={SECTION_TITLE}>Linked organizations</h2>
        <Button
          label="Link organization"
          icon={<Plus className="size-4" strokeWidth={2.4} />}
          onClick={() => setLinking(true)}
          disabled={linking}
          className="h-11 min-w-0 px-4 rounded-[10px] bg-[#2a2148] border border-[#8b6dff] text-[15px] font-bold"
        />
      </div>

      {linking && (
        <LinkOrgForm
          candidates={candidates}
          onCancel={() => setLinking(false)}
          onLink={(candidateId, ratePercent) => {
            onLink(candidateId, ratePercent);
            setLinking(false);
          }}
        />
      )}

      {orgs.map((org) => (
        <OrgCard
          key={org.id}
          org={org}
          selected={org.id === selectedId}
          month={month}
          onSelect={() => onSelect(org.id)}
        />
      ))}

      {orgs.length === 0 && !linking && (
        <div className={cn(CARD, "rounded-[14px] p-6 flex flex-col gap-2")}>
          <p className="text-base font-bold">No organizations linked yet</p>
          <p className="text-sm text-[#bdbdbd]">
            Link a team or school near you. Dime makes its QR code, and its members’ receipts show up here.
          </p>
        </div>
      )}
    </section>
  );
}
