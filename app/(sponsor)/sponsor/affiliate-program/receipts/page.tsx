import AffiliateReceipts from "@/components/sponsor/affiliate-program/receipts";

// ?receipt=<id> opens that receipt (e.g. from a statement entry).
export default async function AffiliateReceiptsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { receipt } = await searchParams;
  return <AffiliateReceipts openId={typeof receipt === "string" && receipt ? receipt : undefined} />;
}
