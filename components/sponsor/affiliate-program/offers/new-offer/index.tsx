"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { routes } from "@/utils/routes";
import Loader from "@/components/common/loader";
import LoadProblem from "@/components/sponsor/load-problem";
import { useAffiliateProgram } from "@/context/affiliate-program";
import { useOfferOptions } from "@/components/sponsor/affiliate-program/offers/use-offer-options";
import OfferForm from "@/components/sponsor/affiliate-program/offers/offer-form";
import { EMPTY } from "@/components/sponsor/affiliate-program/styles";

// New offer: the form, saved as a draft (version 1); it opens the offer to check and publish it.
export default function NewOffer() {
  const router = useRouter();
  const { readOnly } = useAffiliateProgram();
  const options = useOfferOptions();

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={routes.ui.sponsor.affiliateOffers}
        className="self-start inline-flex items-center gap-1.5 text-sm text-[#c9b8ff] hover:text-white"
      >
        <ArrowLeft className="size-4" /> All offers
      </Link>
      <h3 className="font-display font-black uppercase text-[26px] lg:text-[34px] leading-tight">New offer</h3>
      {readOnly ? (
        <p className={EMPTY}>The Affiliate Program is cancelled for this account, so no new offers can be made.</p>
      ) : options.loading ? (
        <Loader />
      ) : !options.view ? (
        <LoadProblem message={`Couldn't load the offer form: ${options.error}`} onRetry={options.reload} />
      ) : (
        <OfferForm
          options={options.view}
          onSaved={(offer) => router.replace(routes.ui.sponsor.affiliateOffer(offer.id))}
          onCancel={() => router.push(routes.ui.sponsor.affiliateOffers)}
        />
      )}
    </div>
  );
}
