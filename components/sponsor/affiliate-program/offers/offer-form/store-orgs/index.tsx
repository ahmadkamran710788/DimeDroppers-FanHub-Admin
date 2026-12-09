"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import { HINT } from "@/components/sponsor/styles";
import OrgRow from "@/components/sponsor/affiliate-program/offers/offer-form/org-row";
import { STORE_ORGS_PAGE, type StoreOrgs } from "@/components/sponsor/affiliate-program/offers/offer-form/use-store-orgs";
import type { OrgSearchItem } from "@/utils/types/affiliate-program";

const LINK = "inline text-[13px] font-normal text-[#c9b8ff] underline hover:text-white";
// Hide / Show organizations: the link's colour, with its chevron on the same line.
const TOGGLE = "inline-flex items-center gap-1 text-[13px] font-normal text-[#c9b8ff] hover:text-white";

interface StoreOrgListProps {
  storeId: string;
  // The store has a map pin, so organizations near it can be found.
  pinned: boolean;
  // The store's nearby organizations; left out while the first page loads.
  orgs?: StoreOrgs;
  // The organizations ticked on the offer (schoolIds).
  value: string[];
  full: boolean;
  onPick: (org: OrgSearchItem, checked: boolean) => void;
  onRetry: () => void;
  // Show more: load the next page.
  onMore: () => void;
}

// Under a ticked store on the offer form: the organizations within 25 miles of it, nearest first, to tick for the
// offer. The nearest 10 load first; Show more loads the next 10 from the server, until all of them are in. The list
// folds away (Hide organizations) while the store stays ticked, leaving how many were picked near it.
export default function StoreOrgList({ storeId, pinned, orgs, value, full, onPick, onRetry, onMore }: StoreOrgListProps) {
  const [open, setOpen] = useState(true);
  let body: React.ReactNode;
  if (!pinned) {
    body = (
      <p className={HINT}>
        This store has no map pin yet, so nearby organizations can&apos;t be found. Search by name below.
      </p>
    );
  } else if (!orgs) {
    body = <Loader size="sm" className="justify-start py-2" />;
  } else if (!orgs.items) {
    body = (
      <p className="text-[13px] text-[#ff9a9a]">
        {orgs.error}{" "}
        <Button variant="text" size="sm" label="Try again" onClick={onRetry} className={LINK} />
      </p>
    );
  } else if (orgs.items.length === 0) {
    body = <p className={HINT}>No organization within 25 miles of this store. Search by name below.</p>;
  } else {
    const remaining = Math.max(0, orgs.total - orgs.items.length);
    const picked = orgs.items.filter((org) => value.includes(org.schoolId)).length;
    const header = (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className={HINT}>
          {open
            ? `Organizations within 25 miles, nearest first (${orgs.items.length} of ${orgs.total.toLocaleString("en-US")})`
            : `Organizations within 25 miles: ${picked} picked`}
        </p>
        <Button
          variant="text"
          size="sm"
          label={open ? "Hide organizations" : "Show organizations"}
          icon={open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          iconPosition="end"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={TOGGLE}
        />
      </div>
    );
    body = !open ? (
      header
    ) : (
      <>
        {header}
        {orgs.items.map((org) => (
          <OrgRow
            key={org.schoolId}
            idPrefix={`offer-store-${storeId}-org`}
            org={org}
            checked={value.includes(org.schoolId)}
            full={full}
            onChange={(checked) => onPick(org, checked)}
          />
        ))}
        {orgs.moreError && <p className="text-[13px] text-[#ff9a9a]">{orgs.moreError}</p>}
        {remaining > 0 && (
          <Button
            variant="text"
            size="sm"
            label={
              orgs.loadingMore
                ? "Loading…"
                : `Show ${Math.min(STORE_ORGS_PAGE, remaining)} more (${remaining.toLocaleString("en-US")} left)`
            }
            onClick={onMore}
            disabled={orgs.loadingMore}
            className={cn(LINK, "self-start")}
          />
        )}
      </>
    );
  }

  return <div className="mb-2 ml-[22px] flex flex-col gap-1.5 border-l border-[#2a2a2a] pl-4">{body}</div>;
}
