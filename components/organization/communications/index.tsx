"use client";

import PageHeading from "@/components/common/page-heading";
import MessagesWorkspace from "@/components/organization/messages/messages-workspace";
import { useOrgChatContext } from "@/context/org-chat";
import { routes } from "@/utils/routes";

// Where an open chat's address points: its own Communications link, or the Inbox page's ?chat=.
const CHAT_HREF = {
  communications: routes.ui.communicationsChat,
  inbox: routes.ui.inboxChat,
};

interface CommunicationsPageProps {
  // From /communications/:id (or the Inbox page's ?chat=): opens that conversation straight away.
  chatId?: string;
  title?: string;
  // Left out to show the title alone (the Inbox page).
  subtitle?: string;
  // Which address an open chat gets.
  chatLinks?: keyof typeof CHAT_HREF;
}

// Communications (Figma 7.1–7.4): chat with the people of the org's teams in one card, the chats list beside the
// open chat. The Inbox page is the same chat under its own title. Conversations are polled once for the dashboard
// (context/org-chat).
export default function CommunicationsPage({
  chatId,
  title = "Communications",
  subtitle = "Reach your players, parents, staff and followers from one place.",
  chatLinks = "communications",
}: CommunicationsPageProps) {
  const { conversations, loading, refresh, upsert } = useOrgChatContext();

  return (
    // On phones the card takes what's left of the screen, and all of it once a chat or a new message is open (the top
    // bar still names the page, and the back arrow brings the title back).
    <div className="group/page flex flex-col gap-10 max-sm:h-full max-sm:gap-6">
      {/* Figma's 94px heading row, the title block centred in it. */}
      <PageHeading title={title} description={subtitle || undefined} className="max-sm:group-has-data-[pane=open]/page:hidden lg:min-h-[94px]" descriptionClassName="max-w-none" />

      {/* Figma's "Messages card" fills the screen under the heading: 605px tall at 900. On phones an open
          chat is the screen less the 80px top bar and 16px over and under it, so it scrolls above its message box. */}
      <div className="h-[calc(100dvh-295px)] min-h-[520px] max-sm:h-auto max-sm:min-h-[340px] max-sm:flex-1 max-sm:has-data-[pane=open]:h-[calc(100dvh-112px)] max-sm:has-data-[pane=open]:flex-none flex rounded-[8px] overflow-hidden bg-[#ffffff0f] isolate">
        <MessagesWorkspace
          // A new chat link starts the workspace over on that conversation.
          key={chatId ?? "list"}
          conversations={conversations}
          loading={loading}
          onRefresh={refresh}
          onUpsert={upsert}
          initialChatId={chatId}
          chatHref={CHAT_HREF[chatLinks]}
        />
      </div>
    </div>
  );
}
