"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Button from "@/components/common/button";
import EmptyState from "@/components/common/empty-state";
import Loader from "@/components/common/loader";
import { fetchConversation, startDirect } from "@/components/organization/messages/chat-api";
import ChatBox from "@/components/organization/messages/chat-box";
import ConversationRow from "@/components/organization/messages/conversation-row";
import GroupForm from "@/components/organization/messages/group-form";
import MemberPicker from "@/components/organization/messages/member-picker";
import PanelHeader from "@/components/organization/messages/panel-header";
import TeamPicker from "@/components/organization/messages/team-picker";
import type { ChatAudience, ChatTeam, MemberTab, OrgConversation, TeamMember } from "@/components/organization/messages/types";
import { cn } from "@/utils/cn";

// What the right pane shows. "chat" is the conversation picked in the list; with none picked yet, a
// "Select a chat" prompt (as in WhatsApp Web) instead of opening one on its own.
type View =
  | { kind: "chat" }
  | { kind: "team" }
  | { kind: "members"; team: ChatTeam }
  | { kind: "group"; team: ChatTeam; audience: ChatAudience };

interface MessagesWorkspaceProps {
  // The org's conversations across all teams, polled once for the dashboard (context/org-chat).
  conversations: OrgConversation[];
  loading: boolean;
  // Refetches the conversations (after a send or a read receipt).
  onRefresh: () => void;
  // Puts a just-created or just-fetched conversation in the list.
  onUpsert: (conversation: OrgConversation) => void;
  // A conversation to open straight away (its own link, /communications/:id).
  initialChatId?: string;
  // The address of a conversation, kept in the URL while it's open so the chat can be linked to and reloaded.
  chatHref?: (conversationId: string) => string;
}

// Communications (Figma 7.1–7.4): the chats list on the left and, beside it, the open chat, "Choose a team" for a
// new message, that team's people, or a new group. On phones one side shows at a time.
export default function MessagesWorkspace({
  conversations,
  loading,
  onRefresh,
  onUpsert,
  initialChatId,
  chatHref,
}: MessagesWorkspaceProps) {
  // The chat the admin picked, or the linked one (/communications/:id); null until one is picked.
  const [chatId, setChatId] = useState<string | null>(initialChatId ?? null);
  // A linked or just-started chat that the polled list doesn't hold yet.
  const [extra, setExtra] = useState<OrgConversation | null>(null);
  const [view, setView] = useState<View>({ kind: "chat" });
  // Phones: the pane replaces the list once something is opened.
  const [paneOpen, setPaneOpen] = useState(Boolean(initialChatId));
  const [tab, setTab] = useState<MemberTab>("players");
  const [selected, setSelected] = useState<string[]>([]);
  const [openingFanId, setOpeningFanId] = useState<string | null>(null);

  const chat = chatId ? (conversations.find((c) => c.id === chatId) ?? (extra?.id === chatId ? extra : null)) : null;

  // A linked chat that isn't in the list (e.g. an old one): fetched once the list is in.
  useEffect(() => {
    if (loading || !chatId || chat) return;
    let cancelled = false;
    fetchConversation(chatId).then((conversation) => {
      if (cancelled) return;
      if (conversation) setExtra(conversation);
      // chat-api has toasted why; back to the "Select a chat" prompt.
      else setChatId(null);
    });
    return () => {
      cancelled = true;
    };
  }, [loading, chatId, chat]);

  // The open chat's own address, without reloading the page (Next keeps usePathname in step).
  useEffect(() => {
    if (chatId && chatHref) window.history.replaceState(null, "", chatHref(chatId));
  }, [chatId, chatHref]);

  const showChat = (conversation: OrgConversation) => {
    if (!conversations.some((c) => c.id === conversation.id)) setExtra(conversation);
    setChatId(conversation.id);
    setView({ kind: "chat" });
    setPaneOpen(true);
  };

  const openChat = (conversation: OrgConversation) => {
    onUpsert(conversation);
    showChat(conversation);
  };

  const newMessage = () => {
    setView({ kind: "team" });
    setPaneOpen(true);
  };

  const pickTeam = (team: ChatTeam) => {
    setTab("players");
    setSelected([]);
    setView({ kind: "members", team });
  };

  // Reopens the existing direct chat with this fan, or starts one (idempotent per team + fan).
  const openDirect = async (team: ChatTeam, member: TeamMember) => {
    const known = conversations.find((c) => c.id === member.directConversationId);
    if (known) {
      showChat(known);
      return;
    }
    setOpeningFanId(member.fan.id);
    const conversation = member.directConversationId
      ? await fetchConversation(member.directConversationId)
      : await startDirect(team, member.fan.id);
    setOpeningFanId(null);
    if (conversation) openChat(conversation);
  };

  const backToList = () => setPaneOpen(false);
  // Nothing to chat in yet: the pane offers "Choose a team" instead.
  const noChats = !loading && conversations.length === 0 && !chat;
  const pane = view.kind === "chat" && noChats ? { kind: "team" as const } : view;

  return (
    <>
      {/* Inbox */}
      <div
        className={cn(
          "w-full lg:w-[360px] shrink-0 min-h-0 flex-col lg:border-r border-[#ffffff14]",
          paneOpen ? "hidden lg:flex" : "flex"
        )}
      >
        <div className="shrink-0 flex items-center justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-6 pb-4">
          <h3 className="font-display font-extrabold text-[28px] leading-9 uppercase text-white">Messages</h3>
          <Button
            variant="cta"
            icon={<Image src="/icons/icon-plus-24.svg" alt="" width={24} height={24} />}
            onClick={newMessage}
            aria-label="New message"
            title="New message"
            className="cursor-pointer shrink-0 size-10 h-10 px-0"
          />
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto panel-scroll max-sm:no-scrollbar px-2 pb-2 flex flex-col">
          {loading ? (
            <Loader className="m-auto" />
          ) : conversations.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm leading-5 text-[#ffffff99]">
              No conversations yet. Message a player, parent, coach or follower of one of your teams.
            </p>
          ) : (
            conversations.map((c) => (
              <ConversationRow key={c.id} conversation={c} active={view.kind === "chat" && c.id === chatId} onClick={() => showChat(c)} />
            ))
          )}
        </div>
      </div>

      {/* The open chat, or the steps of a new message */}
      <div data-pane={paneOpen ? "open" : undefined} className={cn("flex-1 min-w-0 min-h-0 flex-col", paneOpen ? "flex" : "hidden lg:flex")}>
        {pane.kind === "chat" ? (
          !chatId ? (
            <EmptyState
              icon="/icons/icon-sponsor-messages.svg"
              title="Select a chat to start messaging"
              description="Pick a conversation on the left, or start a new message to a player, parent, coach or follower."
              action={<Button variant="glass" label="New message" className="px-6" onClick={newMessage} />}
              className="m-auto max-w-[420px] px-6"
            />
          ) : loading || !chat ? (
            <Loader className="m-auto" />
          ) : (
            <ChatBox key={chat.id} conversation={chat} onBack={backToList} onActivity={onRefresh} />
          )
        ) : pane.kind === "team" ? (
          <>
            <PanelHeader
              title="Choose a team"
              // Back to the chat that was open; with no chats yet, only phones have somewhere to go (the list).
              onBack={noChats ? backToList : () => setView({ kind: "chat" })}
              backClassName={noChats ? "lg:hidden" : undefined}
            />
            <div className="flex-1 min-h-0 overflow-y-auto panel-scroll max-sm:no-scrollbar sm:[scrollbar-gutter:stable] p-4 sm:py-6 sm:pl-6 sm:pr-3 flex flex-col gap-2">
              <TeamPicker onPick={pickTeam} />
            </div>
          </>
        ) : pane.kind === "members" ? (
          <>
            <PanelHeader title={pane.team.name} onBack={() => setView({ kind: "team" })} />
            <MemberPicker
              key={pane.team.id}
              team={pane.team}
              tab={tab}
              onTabChange={setTab}
              selected={selected}
              onSelectedChange={setSelected}
              openingFanId={openingFanId}
              onOpenDirect={(member) => void openDirect(pane.team, member)}
              onNewGroup={(audience) => setView({ kind: "group", team: pane.team, audience })}
            />
          </>
        ) : (
          <>
            <PanelHeader title="New group" onBack={() => setView({ kind: "members", team: pane.team })} />
            <GroupForm
              team={pane.team}
              initialAudience={pane.audience}
              selected={selected}
              onCreated={(conversation) => {
                setSelected([]);
                openChat(conversation);
              }}
            />
          </>
        )}
      </div>
    </>
  );
}
