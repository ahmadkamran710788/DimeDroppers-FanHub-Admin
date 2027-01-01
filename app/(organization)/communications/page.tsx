import CommunicationsPage from "@/components/organization/communications";
import { isCommunicationTab } from "@/components/organization/communications/data";

export default async function Page({ searchParams }: { searchParams: Promise<{ chat?: string; tab?: string }> }) {
  const { chat, tab } = await searchParams;
  return <CommunicationsPage chatId={chat} tab={isCommunicationTab(tab) ? tab : undefined} />;
}
