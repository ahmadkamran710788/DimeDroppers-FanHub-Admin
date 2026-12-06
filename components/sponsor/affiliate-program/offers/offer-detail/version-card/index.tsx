import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { formatInZone, zoneLabel } from "@/utils/time-zone";
import { CARD } from "@/components/sponsor/styles";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { SCOPE_LABELS, benefitText, centsLabel, percentOf, storeLine } from "@/components/sponsor/affiliate-program/data";
import { LABEL } from "@/components/sponsor/affiliate-program/styles";
import type { OfferVersion } from "@/utils/types/affiliate-program";

interface VersionCardProps {
  version: OfferVersion;
  // A small line above the title for a draft ("Unpublished changes" / "Draft"). The live version has none: the
  // page's status badge already says whether it's live, ended or archived.
  heading?: string;
  highlight?: boolean;
  // Shown under the title, above the details (the QR code's store picker).
  picker?: ReactNode;
}

// One version of an offer: what fans get, the commission and rules, the dates in the offer's zone, and its stores
// and organizations (with a warning on any that would stop it from publishing or running).
export default function VersionCard({ version, heading, highlight = false, picker }: VersionCardProps) {
  const zone = version.timezone;
  const scopeLabel = SCOPE_LABELS[version.scope] ?? version.scopeLabel;
  const rows: [string, string][] = [
    ["Applies to", version.scope === "PRODUCT" ? `${scopeLabel}: ${version.productName ?? ""}` : scopeLabel],
    ["Fan benefit", benefitText(version)],
    ["Commission", `${percentOf(version.commissionRateBps)} of the amount before tax and tip`],
    ["Minimum purchase", version.minimumPurchaseCents === null ? "None" : centsLabel(version.minimumPurchaseCents)],
    ["Receipt upload", `Within ${version.receiptWindowDays} days of the purchase`],
    ["Most approved receipts", version.maxApprovedClaims === null ? "No limit" : String(version.maxApprovedClaims)],
    ["Starts", formatInZone(version.startsAt, zone)],
    ["Ends", version.endsAt ? formatInZone(version.endsAt, zone) : "No end date"],
    ["Time zone", zoneLabel(zone)],
  ];

  return (
    <section
      aria-label={heading ?? version.title}
      className={cn(CARD, "rounded-[14px] p-5 flex flex-col gap-4 min-w-0", highlight && "border-[#8b6dff]")}
    >
      {heading && <p className="text-xs font-bold tracking-[1px] text-[#c9b8ff] uppercase">{heading}</p>}
      <div>
        <h4 className="text-[20px] font-bold leading-tight">{version.title}</h4>
        {version.shortDescription && <p className="text-[15px] text-[#bdbdbd] mt-1">{version.shortDescription}</p>}
      </div>

      {picker && <div className="border-b border-[#262626] pb-4">{picker}</div>}

      <dl className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col">
            <dt className={LABEL}>{label}</dt>
            <dd className="text-[15px] break-words">{value}</dd>
          </div>
        ))}
      </dl>

      {(version.legalDisclosure || version.exclusions) && (
        <div className="flex flex-col gap-1 text-sm text-[#bdbdbd]">
          {version.legalDisclosure && <p>Terms: {version.legalDisclosure}</p>}
          {version.exclusions && <p>Exclusions: {version.exclusions}</p>}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <p className={LABEL}>Stores · {version.locations.length}</p>
        {version.locations.length === 0 ? (
          <p className="text-sm text-[#ffc999]">No store yet</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {version.locations.map((location, i) => (
              <li key={location.merchantLocationId ?? i} className="text-sm flex flex-wrap items-center gap-2">
                <span>{storeLine(location)}</span>
                {!location.isActive && (
                  <StatusBadge label={location.sponsorLocationId ? "Switched off" : "Deleted"} tone="amber" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <p className={LABEL}>Organizations · {version.organizations.length}</p>
        {version.organizations.length === 0 ? (
          <p className="text-sm text-[#ffc999]">No organization yet</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {version.organizations.map((org) => (
              <li key={org.associationId} className="text-sm flex flex-wrap items-center gap-2">
                <span>{org.schoolName ?? "Organization"}</span>
                {org.associationStatus !== "ACTIVE" && (
                  <StatusBadge label={`Link ${org.associationStatus.toLowerCase().replace("_", " ")}`} tone="amber" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
