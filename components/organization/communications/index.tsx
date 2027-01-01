"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/common/button";
import PageHeading from "@/components/common/page-heading";
import Tabs from "@/components/common/tabs";
import AnnouncementsTab from "@/components/organization/communications/announcements-tab";
import {
  COMMUNICATION_TABS,
  COMMUNICATION_TAB_LABELS,
  type CommunicationTab,
} from "@/components/organization/communications/data";
import MessagesWorkspace from "@/components/organization/messages/messages-workspace";
import { useOrgChatContext } from "@/context/org-chat";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";

// Where an open chat's address points: its own Communications link, or the Inbox page's ?chat=.
const CHAT_HREF = {
  communications: routes.ui.communicationsChat,
  inbox: routes.ui.inboxChat,
};

const MESSAGES_SUBTITLE = "Reach your players, parents, staff and followers from one place.";

interface CommunicationsPageProps {
  // From /communications/:id (or the Inbox page's ?chat=): opens that conversation straight away.
  chatId?: string;
  // From ?tab= (Communications only).
  tab?: CommunicationTab;
  title?: string;
  // Left out to show the title alone (the Inbox page).
  subtitle?: string;
  // Which address an open chat gets; only Communications has the Messages | Announcements tabs.
  chatLinks?: keyof typeof CHAT_HREF;
}

// Communications (Figma 7.1–7.4, 1665:16933): chat with the people of the org's teams in one card, the chats list
// beside the open chat, and on its second tab the org's announcements. The Inbox page is the same chat under its own
// title, without the tabs. Conversations are polled once for the dashboard (context/org-chat).
export default function CommunicationsPage({
  chatId,
  tab: initialTab = "messages",
  title = "Communications",
  subtitle = MESSAGES_SUBTITLE,
  chatLinks = "communications",
}: CommunicationsPageProps) {
  const router = useRouter();
  const { conversations, loading, refresh, upsert } = useOrgChatContext();
  const withTabs = chatLinks === "communications";
  const [tab, setTab] = useState<CommunicationTab>(withTabs ? initialTab : "messages");
  const announcements = tab === "announcements";

  const changeTab = (next: CommunicationTab) => {
    setTab(next);
    // Keeps the tab on reload and in the back button, without a server round trip.
    window.history.replaceState(null, "", next === "announcements" ? routes.ui.communicationsAnnouncements : routes.ui.communications);
  };

  return (
    // On phones the card takes what's left of the screen, and all of it once a chat or a new message is open (the top
    // bar still names the page, and the back arrow brings the title back).
    <div className="group/page flex flex-col gap-10 max-sm:h-full max-sm:gap-6">
      {/* Figma's heading row (94px with one line, 116 with the Announcements tab's two), the title top-aligned with
          the New Announcement button. */}
      <PageHeading
        title={title}
        description={
          announcements ? (
            <>
              Send news to your whole organization or only to your followers.
              <br className="max-sm:hidden" /> Game, score, prediction and vote updates are sent automatically.
            </>
          ) : (
            subtitle || undefined
          )
        }
        actions={
          announcements && (
            <Button variant="cta" label="New Announcement" onClick={() => router.push(routes.ui.newAnnouncement)} className="shrink-0" />
          )
        }
        className="max-sm:group-has-data-[pane=open]/page:hidden sm:items-start sm:gap-10 lg:min-h-[94px]"
        descriptionClassName="max-w-none"
      />

      {withTabs && (
        <Tabs
          scroll
          size="panel"
          tabs={COMMUNICATION_TABS}
          labels={COMMUNICATION_TAB_LABELS}
          active={tab}
          onChange={changeTab}
          className="shrink-0 max-sm:group-has-data-[pane=open]/page:hidden"
        />
      )}

      {announcements ? (
        <AnnouncementsTab />
      ) : (
        // Figma's "Messages card" fills the screen under the heading (and the tabs): 606px tall at 984. On phones an
        // open chat is the screen less the 80px top bar and 16px over and under it, so it scrolls above its message box.
        <div
          className={cn(
            "min-h-[520px] max-sm:h-auto max-sm:min-h-[340px] max-sm:flex-1 max-sm:has-data-[pane=open]:h-[calc(100dvh-112px)] max-sm:has-data-[pane=open]:flex-none flex rounded-[8px] overflow-hidden bg-[#ffffff0f] isolate",
            withTabs ? "h-[calc(100dvh-378px)]" : "h-[calc(100dvh-295px)]"
          )}
        >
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
      )}
    </div>
  );
}
