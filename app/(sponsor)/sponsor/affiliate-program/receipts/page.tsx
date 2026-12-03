import AffiliateReceipts from "@/components/sponsor/affiliate-program/receipts";

// ?receipt=<id> opens that receipt (a link to one receipt).
export default async function AffiliateReceiptsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { receipt } = await searchParams;
  return <AffiliateReceipts openId={typeof receipt === "string" && receipt ? receipt : undefined} />;
}
