"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { ArrowLeft, Paperclip } from "lucide-react";
import toast from "react-hot-toast";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import RowActionsMenu from "@/components/common/row-actions-menu";
import ChatBar from "@/components/organization/messages/chat-bar";
import { fetchMessages, markRead, MESSAGES_PAGE_SIZE, sendMessage } from "@/components/organization/messages/chat-api";
import ContactAvatar from "@/components/organization/messages/contact-avatar";
import MessageMenu, { type MessageAction } from "@/components/organization/messages/message-menu";
import SelectionFooter from "@/components/organization/messages/selection-footer";
import {
  attachmentPreview,
  CHAT_AVATAR,
  conversationName,
  formatDayLabel,
  formatTime,
  sameDay,
} from "@/components/organization/messages/helpers";
import type { OrgChatMessage, OrgConversation } from "@/components/organization/messages/types";
import { cn } from "@/utils/cn";

const byTime = (a: OrgChatMessage, b: OrgChatMessage) => a.createdAt.localeCompare(b.createdAt);

// Folds a fetched page into what's shown: the server's copy wins, and an optimistic bubble
// goes once its echoed clientMessageId comes back.
const merge = (current: OrgChatMessage[], page: OrgChatMessage[]) => {
  const ids = new Set(page.map((m) => m.id));
  const clientIds = new Set(page.map((m) => m.clientMessageId).filter(Boolean));
  const kept = current.filter((m) => !ids.has(m.id) && !(m.pending && clientIds.has(m.clientMessageId)));
  return [...kept, ...page].sort(byTime);
};

// crypto.randomUUID only exists in secure contexts (https or localhost).
const newClientId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const pendingMessage = (conversationId: string, body: string, clientMessageId: string): OrgChatMessage => ({
  id: clientMessageId,
  conversationId,
  senderIsOrg: true,
  sender: null,
  body,
  attachmentUrl: null,
  attachmentType: null,
  attachmentMimeType: null,
  attachmentFileName: null,
  attachmentThumbnailUrl: null,
  clientMessageId,
  deletedAt: null,
  createdAt: new Date().toISOString(),
  pending: true,
});

// Body of one bubble: a deleted marker, or the fan's attachment with the text as its caption.
function MessageContent({ message: m }: { message: OrgChatMessage }) {
  if (m.deletedAt) return <p className="italic text-white/50">This message was deleted</p>;
  const preview = attachmentPreview(m);
  return (
    <>
      {m.attachmentUrl &&
        (preview ? (
          <a href={m.attachmentUrl} target="_blank" rel="noopener noreferrer" aria-label={m.attachmentFileName ?? "Open attachment"}>
            <Image
              src={preview}
              alt={m.attachmentFileName ?? ""}
              width={240}
              height={160}
              // Presigned S3 URLs, valid for an hour; no remote image host is configured.
              unoptimized
              className="w-60 max-w-full h-40 rounded-xl object-cover bg-black/30"
            />
          </a>
        ) : (
          <a
            href={m.attachmentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 underline underline-offset-2"
          >
            <Paperclip className="size-4 shrink-0" strokeWidth={2} />
            <span className="min-w-0 truncate max-sm:whitespace-normal max-sm:wrap-anywhere">{m.attachmentFileName ?? "Attachment"}</span>
          </a>
        ))}
      {m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
    </>
  );
}

// What the backend can't do yet (pin, reply, reactions, forward, delete, chat settings) shows in the chat only and
// says so; nothing is saved or sent.
const soon = (what: string) => toast(`${what} is coming soon.`);

// The preview line of a pinned or replied-to message.
const quote = (m: OrgChatMessage) => m.body || m.attachmentFileName || "Attachment";

// Figma 1404:12350: the 20px selection box, the CTA gradient with an 18px tick when picked, a 1.5px 40% ring when not.
function SelectBox({ checked }: { checked: boolean }) {
  return checked ? (
    <span
      aria-hidden
      className="size-5 shrink-0 rounded-[4px] flex items-center justify-center"
      style={{ backgroundImage: "var(--gradient-cta-button)", backgroundSize: "100% 100%" }}
    >
      <Image src="/icons/icon-check-white-18-bold.svg" alt="" width={18} height={18} className="size-[18px]" />
    </span>
  ) : (
    <span aria-hidden className="size-5 shrink-0 rounded-[4px] border-[1.5px] border-[#ffffff66]" />
  );
}

interface ChatBoxProps {
  conversation: OrgConversation;
  // Back to the chats list (phones only: from lg up the list stays beside the chat).
  onBack: () => void;
  // Refetches the chats list, after a send or a read receipt.
  onActivity: () => void;
}

// One conversation (Figma 7.1): a header with the avatar, name and team, the messages under day separators with
// "time · Sent" under the org's own, and the composer with its send button. The org sends text only.
export default function ChatBox({ conversation, onBack, onActivity }: ChatBoxProps) {
  const { id, lastMessageAt } = conversation;
  const isGroup = conversation.type === "GROUP";
  const name = conversationName(conversation);

  const [messages, setMessages] = useState<OrgChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasOlder, setHasOlder] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const loadedOnce = useRef(false);
  // Distance from the bottom, saved before older messages go on top so the view doesn't jump.
  const keepFromBottom = useRef<number | null>(null);
  const prevLastId = useRef<string | undefined>(undefined);
  // Chat-only states (Figma 7.5–7.9): the message whose menu is open, the pinned and replied-to ones, reactions, and
  // selection mode. None is saved: the backend has no pins, replies, reactions or deletes yet.
  const [menuFor, setMenuFor] = useState<OrgChatMessage | null>(null);
  const menuAnchor = useRef<HTMLElement | null>(null);
  const [pinned, setPinned] = useState<OrgChatMessage | null>(null);
  const [replyTo, setReplyTo] = useState<OrgChatMessage | null>(null);
  const [reactions, setReactions] = useState<Record<string, string>>({});
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const closeMenu = useCallback(() => setMenuFor(null), []);

  // The latest page: on open, and again whenever polling moves the conversation's lastMessageAt.
  useEffect(() => {
    let cancelled = false;
    fetchMessages(id).then((page) => {
      if (cancelled) return;
      setLoading(false);
      if (!page) return;
      const firstLoad = !loadedOnce.current;
      loadedOnce.current = true;
      if (firstLoad) setHasOlder(page.length === MESSAGES_PAGE_SIZE);
      setMessages((prev) => merge(prev, page));
      // Read on open, and whenever a fan's message arrives while the chat is open.
      if (firstLoad || page[page.length - 1]?.senderIsOrg === false) {
        void markRead(id).then(() => onActivity());
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id, lastMessageAt, onActivity]);

  const lastId = messages[messages.length - 1]?.id;
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (keepFromBottom.current !== null) {
      list.scrollTop = list.scrollHeight - keepFromBottom.current;
      keepFromBottom.current = null;
    } else if (lastId !== prevLastId.current) {
      list.scrollTop = list.scrollHeight;
    }
    prevLastId.current = lastId;
  }, [messages, lastId]);

  const loadOlder = async () => {
    const oldest = messages.find((m) => !m.pending);
    if (!oldest) return;
    setLoadingOlder(true);
    const page = await fetchMessages(id, oldest.id);
    setLoadingOlder(false);
    if (!page) return;
    if (listRef.current) keepFromBottom.current = listRef.current.scrollHeight - listRef.current.scrollTop;
    setHasOlder(page.length === MESSAGES_PAGE_SIZE);
    setMessages((prev) => merge(prev, page));
  };

  const send = async () => {
    const text = draft.trim();
    if (!text) return;
    if (replyTo) {
      toast("Replies are coming soon. Close the reply bar to send it as a normal message.");
      return;
    }
    const clientMessageId = newClientId();
    setDraft("");
    setMessages((prev) => [...prev, pendingMessage(id, text, clientMessageId)]);

    const sent = await sendMessage(id, text, clientMessageId);
    if (!sent) {
      // chat-api has toasted the reason; put the text back so it isn't lost.
      setMessages((prev) => prev.filter((m) => m.id !== clientMessageId));
      setDraft((current) => current || text);
      return;
    }
    // The send response has no status; a new message is SENT until a fan reads it.
    setMessages((prev) => merge(prev.filter((m) => m.id !== clientMessageId), [{ ...sent, status: sent.status ?? "SENT" }]));
    onActivity();
  };

  const statusLabel = (m: OrgChatMessage) => {
    if (m.pending) return "Sending…";
    if (isGroup) {
      const seen = m.seenBy?.length ?? 0;
      return seen > 0 ? `Seen by ${seen}` : "Sent";
    }
    return m.status === "SEEN" ? "Seen" : "Sent";
  };

  const openMenu = (m: OrgChatMessage, e: MouseEvent<HTMLElement>) => {
    // A tap on an attachment link opens the file instead.
    if ((e.target as HTMLElement).closest("a")) return;
    menuAnchor.current = e.currentTarget;
    setMenuFor(m);
  };

  const togglePicked = (messageId: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(messageId)) next.delete(messageId);
      else next.add(messageId);
      return next;
    });

  const stopSelecting = () => {
    setSelecting(false);
    setPicked(new Set());
  };

  const onMessageAction = (m: OrgChatMessage, action: MessageAction) => {
    if (action === "reply") setReplyTo(m);
    else if (action === "pin") {
      setPinned(m);
      toast("Pinned here for now. Pinned messages aren't saved yet.");
    } else if (action === "copy") {
      void navigator.clipboard.writeText(m.body ?? "").then(
        () => toast.success("Copied"),
        () => toast.error("Couldn't copy the text")
      );
    } else if (action === "select") {
      setSelecting(true);
      setPicked(new Set([m.id]));
    } else if (action === "forward") soon("Forwarding messages");
    else soon("Deleting messages");
  };

  const react = (m: OrgChatMessage, emoji: string) => {
    setReactions((prev) => ({ ...prev, [m.id]: emoji }));
    toast("Shown here for now. Reactions aren't saved yet.");
  };

  const fan = conversation.participants[0]?.fan;
  const subtitle = isGroup
    ? [`${conversation.participants.length} people`, conversation.team?.name].filter(Boolean).join(" · ")
    : (conversation.team?.name ?? "");

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Conversation header */}
      <div className="shrink-0 flex items-center gap-3 px-4 py-3 sm:px-6 sm:py-4 sm:h-20 border-b border-[#ffffff14]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to chats"
          className="lg:hidden cursor-pointer size-9 -ml-2 shrink-0 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="size-5" strokeWidth={2} />
        </button>
        <ContactAvatar name={name} src={isGroup ? null : fan?.avatarUrl} group={isGroup} className={CHAT_AVATAR} />
        <div className="flex-1 min-w-0 flex flex-col">
          <span className="truncate text-base font-semibold leading-6 text-white">{name}</span>
          {subtitle && <span className="truncate text-sm leading-[19px] text-[#ffffff99]">{subtitle}</span>}
        </div>
        {/* Figma 7.5 "Chat settings": the 106px Actions button (the kebab alone on phones) and its 248px menu. */}
        <RowActionsMenu
          ariaLabel="Chat actions"
          trigger={
            <>
              <span className="max-sm:sr-only text-base font-medium leading-6 text-white">Actions</span>
              <Image src="/icons/icon-kebab.svg" alt="" width={18} height={18} className="size-[18px]" />
            </>
          }
          className="size-auto h-10 pl-3 pr-2 gap-2 shadow-none max-sm:w-10 max-sm:px-2"
          menuClassName="min-w-[248px]"
          items={[
            { label: "Mute Chat", icon: <Image src="/icons/menu/mute.svg" alt="" width={18} height={18} />, onSelect: () => soon("Muting chats") },
            { label: "Manage Members", icon: <Image src="/icons/menu/users.svg" alt="" width={18} height={18} />, onSelect: () => soon("Managing members") },
            {
              label: "Restrict Messaging",
              icon: <Image src="/icons/menu/restrict.svg" alt="" width={18} height={18} />,
              onSelect: () => soon("Restricting messaging"),
            },
            {
              label: "Delete Chat",
              variant: "destructive",
              icon: <Image src="/icons/menu/trash.svg" alt="" width={18} height={18} />,
              onSelect: () => soon("Deleting chats"),
            },
          ]}
        />
      </div>

      {pinned && (
        <ChatBar icon="/icons/icon-pin-message-24.svg" title="Pinned Message" body={quote(pinned)} closeLabel="Unpin message" onClose={() => setPinned(null)} />
      )}

      {/* Messages: pinned to the bottom while they fit, scrolling once they don't. */}
      <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto panel-scroll max-sm:no-scrollbar p-4 sm:p-6 flex flex-col">
        {loading ? (
          <Loader className="m-auto" />
        ) : messages.length === 0 ? (
          <p className="m-auto text-center text-sm leading-5 text-[#ffffff80]">
            {isGroup ? "Send the first message to the group." : `Say hello to ${name}.`}
          </p>
        ) : (
          <div className="mt-auto flex flex-col gap-2">
            {hasOlder && (
              <Button
                size="sm"
                label={loadingOlder ? "Loading…" : "Load older messages"}
                onClick={() => void loadOlder()}
                disabled={loadingOlder}
                className="cursor-pointer self-center text-white/70 bg-white/5 hover:bg-white/10"
              />
            )}
            {messages.map((m, i) => (
              <Fragment key={m.id}>
                {(i === 0 || !sameDay(messages[i - 1].createdAt, m.createdAt)) && (
                  <p className="self-center text-sm leading-[19px] text-[#ffffff80]">{formatDayLabel(m.createdAt)}</p>
                )}
                {(() => {
                  const own = m.senderIsOrg;
                  // A message that is still sending or was deleted has no actions.
                  const actionable = !m.pending && !m.deletedAt;
                  const reaction = reactions[m.id];
                  const message = (
                    <div className={cn("max-w-[80%] flex flex-col gap-1", own ? "items-end" : "items-start", !selecting && (own ? "self-end" : "self-start"))}>
                      {/* Tapping a message opens its menu (Figma 7.6); in selection mode the row around it picks it. */}
                      <div
                        role={actionable && !selecting ? "button" : undefined}
                        tabIndex={actionable && !selecting ? 0 : undefined}
                        aria-haspopup={actionable && !selecting ? "menu" : undefined}
                        aria-label={actionable && !selecting ? "Message actions" : undefined}
                        onClick={actionable && !selecting ? (e) => openMenu(m, e) : undefined}
                        onKeyDown={
                          actionable && !selecting
                            ? (e) => {
                                if (e.key !== "Enter" && e.key !== " ") return;
                                e.preventDefault();
                                menuAnchor.current = e.currentTarget;
                                setMenuFor(m);
                              }
                            : undefined
                        }
                        className={cn(
                          "max-w-full px-4 py-2 rounded-[16px] text-base leading-6 text-white flex flex-col gap-2 outline-none focus-visible:ring-2 focus-visible:ring-steel-blue",
                          own ? "rounded-br-[4px]" : "rounded-bl-[4px] bg-[#ffffff14]",
                          actionable && !selecting && "cursor-pointer",
                          m.pending && "opacity-70"
                        )}
                        style={own ? { backgroundImage: "var(--gradient-cta-button)", backgroundSize: "100% 100%" } : undefined}
                      >
                        <MessageContent message={m} />
                      </div>
                      {reaction && (
                        <span className="h-6 inline-flex items-center gap-1 px-2 py-1 rounded-[12px] bg-[#ffffff1f] text-sm font-medium leading-4 text-white">
                          <span aria-hidden>{reaction}</span>1
                        </span>
                      )}
                      {/* Figma 7.6: "Marcus Bell · Parent · 2:34 PM" under a fan's message; the API has no role yet. */}
                      <span className="max-w-full wrap-break-word text-sm leading-[19px] text-[#ffffff80]">
                        {own
                          ? `${formatTime(m.createdAt)} · ${statusLabel(m)}`
                          : [m.sender?.name ?? (isGroup ? null : name), formatTime(m.createdAt)].filter(Boolean).join(" · ")}
                      </span>
                    </div>
                  );
                  if (!selecting) return message;
                  const on = picked.has(m.id);
                  return (
                    // A whole clickable row (the box and the message), not an action button. Figma 1404:11774.
                    <div
                      role="checkbox"
                      aria-checked={on}
                      aria-disabled={!actionable || undefined}
                      tabIndex={actionable ? 0 : -1}
                      onClick={() => actionable && togglePicked(m.id)}
                      onKeyDown={(e) => {
                        if (!actionable || (e.key !== "Enter" && e.key !== " ")) return;
                        e.preventDefault();
                        togglePicked(m.id);
                      }}
                      className={cn(
                        "w-full flex items-center px-4 py-2 rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-steel-blue transition-colors",
                        own ? "justify-between gap-4" : "gap-4",
                        on ? "bg-[#ffffff0f]" : actionable && "hover:bg-white/[0.04]",
                        actionable ? "cursor-pointer" : "opacity-50"
                      )}
                    >
                      <SelectBox checked={on} />
                      {message}
                    </div>
                  );
                })()}
              </Fragment>
            ))}
          </div>
        )}
      </div>

      {menuFor && (
        <MessageMenu
          anchorRef={menuAnchor}
          own={menuFor.senderIsOrg}
          onClose={closeMenu}
          onReact={(emoji) => react(menuFor, emoji)}
          onMoreReactions={() => soon("More reactions")}
          onAction={(action) => onMessageAction(menuFor, action)}
        />
      )}

      {replyTo && !selecting && (
        <ChatBar
          icon="/icons/icon-corner-up-left-24.svg"
          title={`Reply to ${replyTo.senderIsOrg ? "yourself" : (replyTo.sender?.name ?? name)}`}
          body={quote(replyTo)}
          closeLabel="Cancel reply"
          onClose={() => setReplyTo(null)}
        />
      )}

      {selecting ? (
        <SelectionFooter
          count={picked.size}
          onCancel={stopSelecting}
          onForward={() => soon("Forwarding messages")}
          onDelete={() => soon("Deleting messages")}
        />
      ) : (
        /* Composer: Figma's white 48px field and the square send button, 16px apart. */
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="shrink-0 flex items-end gap-4 max-sm:gap-3 px-4 py-3 sm:px-6 sm:py-4 border-t border-[#ffffff14]"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends; Shift+Enter adds a new line.
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            rows={1}
            maxLength={4000}
            placeholder="Type a message"
            aria-label="Message"
            // Grows with its lines (field-sizing) up to five, from Figma's single 48px line.
            className="flex-1 min-w-0 min-h-12 max-h-[136px] field-sizing-content resize-none rounded-[8px] border-2 border-[#0b1c2d1c] bg-white px-[14px] py-[10px] text-base font-medium leading-6 text-midnight-navy shadow-[inset_0px_1px_0px_0px_#ffffff29] placeholder:text-midnight-navy/60 focus:outline-none focus:ring-2 focus:ring-steel-blue"
          />
          {/* Never faded: Figma 7.1 shows it at full strength over the empty field; an empty send does nothing. */}
          <Button
            type="submit"
            variant="cta"
            icon={<Image src="/icons/icon-send-24.svg" alt="" width={24} height={24} />}
            aria-label="Send message"
            className="cursor-pointer shrink-0 w-12 px-0"
          />
        </form>
      )}
    </div>
  );
}
