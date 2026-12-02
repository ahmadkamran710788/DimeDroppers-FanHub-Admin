import StatementDetail from "@/components/sponsor/affiliate-program/statements/statement-detail";

export default async function StatementPage({ params }: { params: Promise<{ statementId: string }> }) {
  const { statementId } = await params;
  return <StatementDetail statementId={statementId} />;
}
