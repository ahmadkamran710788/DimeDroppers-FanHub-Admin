"use client";

import { useState } from "react";
import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import Select from "@/components/common/select";
import { FIELD, OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/components/sponsor/styles";
import { DEFAULT_RATE, GIVEBACK_RATE_OPTIONS } from "@/components/sponsor/merchant-program/data";
import type { MerchantCandidate } from "@/utils/types/merchant-program";

interface LinkOrgFormProps {
  // Nearby organizations that aren't linked yet.
  candidates: MerchantCandidate[];
  onCancel: () => void;
  onLink: (candidateId: string, ratePercent: number) => void;
}

const LABEL = "text-[13px] text-[#c4c4c4]";
const FIELD_CLASS = cn(FIELD, "h-12 px-3 text-[15px]");

// Picks a nearby organization and the share of each purchase given back to it.
export default function LinkOrgForm({ candidates, onCancel, onLink }: LinkOrgFormProps) {
  const [candidateId, setCandidateId] = useState(candidates[0]?.id ?? "");
  const [rate, setRate] = useState(String(DEFAULT_RATE));
  const none = candidates.length === 0;

  return (
    <div className="bg-[#17151f] border border-[#4a3f7a] rounded-[14px] p-[18px] flex flex-col gap-3">
      <div className="text-[13px] font-bold tracking-[1px]">LINK AN ORGANIZATION</div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        <Select
          label="Organization near you"
          name="merchant-link-org"
          value={candidateId}
          onChange={(e) => setCandidateId(e.target.value)}
          options={candidates.map((c) => ({ label: c.name, value: c.id }))}
          placeholder={none ? "No more organizations nearby" : "Choose an organization"}
          disabled={none}
          variant="dark"
          className="min-w-0"
          labelClassName={LABEL}
          selectClassName={FIELD_CLASS}
        />
        <Select
          label="Giveback per purchase"
          name="merchant-link-rate"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          options={GIVEBACK_RATE_OPTIONS}
          disabled={none}
          variant="dark"
          className="min-w-0"
          labelClassName={LABEL}
          selectClassName={FIELD_CLASS}
        />
      </div>
      <div className="flex flex-wrap justify-end gap-2.5">
        <Button
          label="Cancel"
          onClick={onCancel}
          className={cn(OUTLINE_BUTTON, "h-11 px-4 rounded-[10px] text-[15px] font-semibold")}
        />
        <Button
          label="Link and create QR"
          onClick={() => onLink(candidateId, Number(rate))}
          disabled={!candidateId}
          className={cn(PRIMARY_BUTTON, "h-11 px-[18px] rounded-[10px] text-[15px]")}
        />
      </div>
    </div>
  );
}
