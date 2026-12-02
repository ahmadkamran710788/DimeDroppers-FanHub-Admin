import OfferDetail from "@/components/sponsor/affiliate-program/offers/offer-detail";

export default async function OfferPage({ params }: { params: Promise<{ offerId: string }> }) {
  const { offerId } = await params;
  return <OfferDetail offerId={offerId} />;
}
