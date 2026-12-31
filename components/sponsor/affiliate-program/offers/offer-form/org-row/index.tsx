"use client";

import CheckField from "@/components/common/check-field";
import LogoMark from "@/components/sponsor/affiliate-program/logo-mark";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import type { OrgSearchItem } from "@/utils/types/affiliate-program";

interface OrgRowProps {
  // Keeps the tick's id unique where the same organization shows under two stores.
  idPrefix: string;
  org: OrgSearchItem;
  checked: boolean;
  // The offer has the most organizations allowed: a row not ticked can't be ticked.
  full: boolean;
  // The other store it's picked at ("Publix"): shown ticked and greyed, and only that store's list can untick it.
  pickedAt?: string;
  onChange: (checked: boolean) => void;
}

// One organization to tick on the offer: logo, name, "School · Homewood, AL · 1.2 mi", whether it's in the
// merchant's organizations already (or was removed from them), and the other store it's picked at, if any.
export default function OrgRow({ idPrefix, org, checked, full, pickedAt, onChange }: OrgRowProps) {
  const name = org.name ?? "Organization";
  const hint = [
    org.organizationTypeLabel,
    [org.city, org.state].filter(Boolean).join(", "),
    org.distanceMiles !== null ? `${org.distanceMiles} mi` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <CheckField
      id={`${idPrefix}-${org.schoolId}`}
      checked={checked || Boolean(pickedAt)}
      onChange={onChange}
      disabled={Boolean(pickedAt) || (!checked && full)}
      ariaLabel={name}
      align="center"
      label={
        <span className="flex items-center gap-3 max-sm:gap-2 py-1">
          <LogoMark logoUrl={org.logoUrl} name={org.name} size={32} />
          <span className="flex min-w-0 flex-col">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{name}</span>
              {pickedAt && <StatusBadge label={`Picked at ${pickedAt}`} tone="violet" className="whitespace-normal" />}
              {org.added && <StatusBadge label="In your organizations" tone="grey" />}
              {org.link?.status === "REMOVED" && <StatusBadge label="Removed from your organizations" tone="amber" />}
            </span>
            {hint && <span className="text-[13px] text-[#a8a8a8]">{hint}</span>}
          </span>
        </span>
      }
    />
  );
}
