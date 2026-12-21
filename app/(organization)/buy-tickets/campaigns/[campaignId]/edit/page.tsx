import CampaignFormPage from "@/components/organization/buy-tickets/campaign-form-page";

export default async function Page({ params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params;
  return <CampaignFormPage campaignId={campaignId} />;
}
