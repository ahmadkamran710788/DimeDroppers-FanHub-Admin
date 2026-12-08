"use client";

import { useState } from "react";
import { cn } from "@/utils/cn";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import { HINT } from "@/components/sponsor/styles";
import OrgRow from "@/components/sponsor/affiliate-program/offers/offer-form/org-row";
import type { StoreOrgs } from "@/components/sponsor/affiliate-program/offers/offer-form/use-store-orgs";
import type { OrgSearchItem } from "@/utils/types/affiliate-program";

// Organizations shown at first, and added by each Show more.
const STEP = 10;
const LINK = "inline text-[13px] font-normal text-[#c9b8ff] underline hover:text-white";

interface StoreOrgListProps {
  storeId: string;
  // The store has a map pin, so organizations near it can be found.
  pinned: boolean;
  // The store's nearby organizations; left out while they load.
  orgs?: StoreOrgs;
  // The organizations ticked on the offer (schoolIds).
  value: string[];
  full: boolean;
  onPick: (org: OrgSearchItem, checked: boolean) => void;
  onRetry: () => void;
}

// Under a ticked store on the offer form: the organizations within 25 miles of it, nearest first, to tick for the
// offer. The nearest 10 show, Show more adds 10 at a time; a ticked one further down shows too, so no pick hides.
export default function StoreOrgList({ storeId, pinned, orgs, value, full, onPick, onRetry }: StoreOrgListProps) {
  const [shown, setShown] = useState(STEP);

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
    const items = orgs.items;
    const rows = items.filter((org, i) => i < shown || value.includes(org.schoolId));
    const hidden = items.length - rows.length;
    body = (
      <>
        <p className={HINT}>Organizations within 25 miles, nearest first</p>
        {rows.map((org) => (
          <OrgRow
            key={org.schoolId}
            idPrefix={`offer-store-${storeId}-org`}
            org={org}
            checked={value.includes(org.schoolId)}
            full={full}
            onChange={(checked) => onPick(org, checked)}
          />
        ))}
        {hidden > 0 ? (
          <Button
            variant="text"
            size="sm"
            label={`Show more (${hidden} more nearby)`}
            onClick={() => setShown((n) => n + STEP)}
            className={cn(LINK, "self-start")}
          />
        ) : (
          orgs.total > items.length && (
            <p className={HINT}>
              Showing the nearest {items.length} of {orgs.total.toLocaleString("en-US")}. Search by name below for the
              others.
            </p>
          )
        )}
      </>
    );
  }

  return (
    <div className="mb-2 ml-[22px] flex flex-col gap-1.5 border-l border-[#2a2a2a] pl-4">{body}</div>
  );
}
