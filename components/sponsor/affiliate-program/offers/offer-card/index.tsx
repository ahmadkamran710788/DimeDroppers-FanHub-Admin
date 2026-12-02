import Link from "next/link";
import { plural } from "@/utils/helper";
import { formatInZone } from "@/utils/time-zone";
import { routes } from "@/utils/routes";
import StatusBadge from "@/components/sponsor/affiliate-program/status-badge";
import { benefitText, OFFER_TONE, percentOf } from "@/components/sponsor/affiliate-program/data";
import type { Offer } from "@/utils/types/affiliate-program";

interface OfferCardProps {
  offer: Offer;
}

// An offer in the list: the version fans see (or the draft), its status, what fans get, the commission, where and
// for whom, and its dates in the offer's zone. Opens the offer.
export default function OfferCard({ offer }: OfferCardProps) {
  const version = offer.live ?? offer.draft;
  if (!version) return null;
  const dates = `${formatInZone(version.startsAt, version.timezone, false)} – ${
    version.endsAt ? formatInZone(version.endsAt, version.timezone, false) : "no end date"
  }`;
  return (
    <Link
      href={routes.ui.sponsor.affiliateOffer(offer.id)}
      className="flex flex-wrap items-center gap-4 px-4 py-3.5 rounded-[12px] border border-[#262626] bg-[#0b0b0b] hover:border-[#3a3a3a] transition-colors"
    >
      <div className="flex-[1_1_280px] min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[17px] font-bold">{version.title}</span>
          <StatusBadge label={offer.statusLabel} tone={OFFER_TONE[offer.status]} />
          {offer.live && offer.draft && <StatusBadge label="Unpublished changes" tone="amber" />}
        </div>
        <p className="text-sm text-[#bdbdbd]">
          {benefitText(version)}
          {version.scope === "PRODUCT" && version.productName ? ` · ${version.productName}` : ""} · {dates}
        </p>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#d4d4d4]">
        <span>
          <span className="text-[#a8a8a8]">Commission </span>
          {percentOf(version.commissionRateBps)}
        </span>
        <span>{plural(version.locations.length, "store")}</span>
        <span>{plural(version.organizations.length, "organization")}</span>
      </div>
    </Link>
  );
}
