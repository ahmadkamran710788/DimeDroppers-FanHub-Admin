import CommunicationsPage from "@/components/organization/communications";

// A chat's own link: Communications with that conversation open.
export default async function Page({ params }: { params: Promise<{ "conversation-id": string }> }) {
  const { "conversation-id": conversationId } = await params;
  return <CommunicationsPage chatId={conversationId} />;
}
