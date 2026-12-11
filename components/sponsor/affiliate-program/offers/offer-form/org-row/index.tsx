"use client";

import CheckField from "@/components/common/check-field";
import LogoMark from "@/components/sponsor/affiliate-program/logo-mark";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import type { OrgSearchItem } from "@/utils/types/affiliate-program";

interface OrgRowProps {
  // Keeps the tick's id unique where the same organization shows twice (under two stores, in the name search).
  idPrefix: string;
  org: OrgSearchItem;
  checked: boolean;
  // The offer has the most organizations allowed: a row not ticked can't be ticked.
  full: boolean;
  onChange: (checked: boolean) => void;
}

// One organization to tick on the offer: logo, name, "School · Homewood, AL · 1.2 mi", and whether it's in the
// merchant's organizations already (or was removed from them).
export default function OrgRow({ idPrefix, org, checked, full, onChange }: OrgRowProps) {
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
      checked={checked}
      onChange={onChange}
      disabled={!checked && full}
      ariaLabel={name}
      align="center"
      label={
        <span className="flex items-center gap-3 py-1">
          <LogoMark logoUrl={org.logoUrl} name={org.name} size={32} />
          <span className="flex min-w-0 flex-col">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{name}</span>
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
