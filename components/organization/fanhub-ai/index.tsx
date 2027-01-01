"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { Power } from "lucide-react";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import Loader from "@/components/common/loader";
import ChatPane from "@/components/organization/fanhub-ai/chat-pane";
import SettingsModal from "@/components/organization/fanhub-ai/settings-modal";
import ThreadRow from "@/components/organization/fanhub-ai/thread-row";
import { useAgentSettings } from "@/components/organization/fanhub-ai/use-agent-settings";
import { useAgentThread } from "@/components/organization/fanhub-ai/use-agent-thread";
import { useAgentThreads } from "@/components/organization/fanhub-ai/use-agent-threads";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";

interface FanHubAiPageProps {
  // From ?thread=: the chat to open.
  threadId?: string;
}

// FanHub AI (Figma 8.1–8.5): the organization's own AI agent (FANHUB_ORGANISER_AGENT_FRONTEND.md). The organiser
// chats with it in plain language; it reads, changes and removes records only inside this organization, and every
// change waits for Confirm. The page title is in the top bar; here, what the agent does beside the gear (Agent
// settings: on / off and its areas) and New chat, then the chats (which fold to a 40px strip) and the open chat.
export default function FanHubAiPage({ threadId }: FanHubAiPageProps) {
  const settingsState = useAgentSettings();
  const { threads, loading: threadsLoading, error: threadsError, refresh: refreshThreads, touch, remove } = useAgentThreads();
  const [selectedId, setSelectedId] = useState<string | null>(threadId ?? null);
  // Changes when the organiser opens a chat (not when a new chat gets its thread), so the box starts empty.
  const [paneKey, setPaneKey] = useState(0);
  // Below xl the list and the chat take turns.
  const [showChat, setShowChat] = useState(!!threadId);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // The chats list folded away, so the open chat takes the card's width (Figma 8.5).
  const [collapsed, setCollapsed] = useState(false);
  // The chat waiting on the delete confirmation (from the list's ⋮ menu or the open chat's bin).
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // The URL keeps the open chat, so a reload comes back to it (no navigation: the page keeps its state).
  const select = useCallback((id: string | null) => {
    setSelectedId(id);
    window.history.replaceState(null, "", id ? routes.ui.fanhubAiThread(id) : routes.ui.fanhubAi);
  }, []);

  const open = (id: string | null) => {
    select(id);
    setPaneKey((key) => key + 1);
    setShowChat(true);
  };

  const chat = useAgentThread({ threadId: selectedId, onCreated: select, onReply: touch });

  const settings = settingsState.settings;
  const agentOff = settings?.enabled === false;
  const summary = threads?.find((t) => t.id === selectedId);
  const title = chat.thread?.title || summary?.title || "New chat";

  // Deleting the open chat also closes it; another one just leaves the list.
  const deleteThread = async (id: string) => {
    const deleted = await remove(id);
    if (deleted && id === selectedId) {
      open(null);
      setShowChat(false);
    }
    return deleted;
  };

  return (
    <div className="flex flex-col gap-10 max-sm:h-full max-sm:gap-6">
      {/* On phones an open chat takes the whole screen: the intro and its buttons come back with the chats list. */}
      <div className={cn("flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10 max-sm:gap-4", showChat && "max-sm:hidden")}>
        <p className="flex-1 min-w-0 text-base leading-6 text-white">
          <span className="block max-w-[734px]">
            Your organization&apos;s own AI agent. Ask it to look up, add or change your games, teams, campaigns, tickets
            and more. Nothing changes until you confirm.
          </span>
        </p>
        <div className="flex gap-4 shrink-0">
          <Button
            variant="glass"
            icon={<Image src="/icons/icon-settings.svg" alt="" width={24} height={24} className="size-6" />}
            aria-label="Agent settings"
            title="Agent settings"
            onClick={() => setSettingsOpen(true)}
            disabled={!settings}
            className="size-12 px-0"
          />
          <Button variant="cta" label="New Chat" onClick={() => open(null)} className="max-sm:flex-1" />
        </div>
      </div>

      {settingsState.error && !settings && (
        <p className="text-sm text-white/60">{settingsState.error}</p>
      )}

      {agentOff && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#ffc999]/30 bg-[#3d2a12] px-4 py-3",
            // The open chat says so itself, in place of its message box.
            showChat && "max-sm:hidden"
          )}
        >
          <p className="flex items-center gap-2 text-sm text-[#ffc999]">
            <Power className="size-4 shrink-0" aria-hidden="true" />
            Your agent is turned off. Your chats stay readable, but it won’t answer until you turn it on.
          </p>
          <Button size="sm" label="Turn it on" onClick={() => setSettingsOpen(true)} className="h-9 px-4 text-sm bg-white/15" />
        </div>
      )}

      {/* Figma "Messages card": the page's last 652px at 900px tall (80px top bar, 40px padding, the 48px header row and
          40px gap above it, 40px under it). Below xl the chats and the open chat take turns. */}
      <div
        className={cn(
          "h-[calc(100dvh-248px)] min-h-[560px] max-sm:min-h-[340px] flex rounded-[8px] overflow-hidden bg-[#ffffff0f] isolate",
          // Phones: the chats list grows with the page; an open chat is the screen less the 80px top bar and 16px
          // over and under it, so it scrolls above its message box.
          showChat ? "max-sm:h-[calc(100dvh-112px)]" : "max-sm:h-auto max-sm:flex-1"
        )}
      >
        <section
          aria-label="Chats"
          className={cn(
            "w-full shrink-0 min-h-0 flex flex-col xl:border-r border-[#ffffff14]",
            collapsed ? "xl:w-[41px]" : "xl:w-[255px]",
            showChat && "hidden xl:flex"
          )}
        >
          {/* Figma "Chats header": "Chats (8)" and the fold icon, 24px in (8px when folded), 57px with its rule. */}
          <div
            className={cn(
              "h-[57px] shrink-0 flex items-center justify-between gap-3 border-b border-[#ffffff14]",
              collapsed ? "px-4 sm:px-6 xl:px-2" : "px-4 sm:px-6"
            )}
          >
            <h3 className={cn("text-base font-medium leading-6 text-white", collapsed && "xl:sr-only")}>
              {threads ? `Chats (${threads.length})` : "Chats"}
            </h3>
            <Button
              variant="text"
              size="icon"
              icon={<Image src="/icons/icon-sidebar.svg" alt="" width={24} height={24} className="size-6" />}
              aria-label={collapsed ? "Show chats" : "Hide chats"}
              aria-expanded={!collapsed}
              title={collapsed ? "Show chats" : "Hide chats"}
              onClick={() => setCollapsed((c) => !c)}
              className="hidden xl:flex size-6 rounded-[4px] hover:bg-white/10"
            />
          </div>
          {/* Figma "Chat list": rows 8px in (the scrollbar's 8px gutter is the right 8), 40px each. */}
          <div className={cn("panel-scrollbar max-sm:no-scrollbar flex-1 min-h-0 overflow-y-auto pl-2 max-sm:pr-2 py-2 flex flex-col", collapsed && "xl:hidden")}>
            {threadsLoading ? (
              <Loader className="m-auto" />
            ) : !threads ? (
              <div className="m-auto flex flex-col items-center gap-3 px-4 text-center">
                <p className="text-sm text-white/60">{threadsError ?? "Couldn’t load your chats."}</p>
                <Button size="sm" label="Try again" onClick={() => void refreshThreads()} className="h-9 px-4 text-sm" />
              </div>
            ) : threads.length === 0 ? (
              <p className="m-auto px-4 text-center text-sm leading-5 text-[#ffffff80]">
                No chats yet. Ask your agent something to start one.
              </p>
            ) : (
              threads.map((thread) => (
                <ThreadRow
                  key={thread.id}
                  thread={thread}
                  selected={thread.id === selectedId}
                  onSelect={() => open(thread.id)}
                  onDelete={() => setConfirmDelete(thread.id)}
                />
              ))
            )}
          </div>
        </section>

        <ChatPane
          key={paneKey}
          thread={chat.thread}
          title={title}
          loading={chat.loading}
          loadError={chat.loadError}
          waiting={chat.waiting}
          notice={chat.notice}
          outgoing={chat.outgoing}
          expiredTokens={chat.expiredTokens}
          agentOff={agentOff}
          onSend={chat.send}
          onAnswer={chat.answer}
          onRefresh={chat.refresh}
          canRetry={chat.canRetry}
          onRetry={chat.retry}
          onDelete={selectedId ? () => setConfirmDelete(selectedId) : undefined}
          onBack={() => setShowChat(false)}
          onOpenSettings={() => setSettingsOpen(true)}
          className={cn("flex-1", !showChat && "hidden xl:flex")}
        />
      </div>

      {settingsOpen && settings && (
        <SettingsModal settings={settings} onClose={() => setSettingsOpen(false)} onSave={settingsState.save} />
      )}

      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete this chat?"
        message="The chat and its messages are removed from your list. Changes the agent already made stay as they are."
        confirmLabel="Delete chat"
        busyLabel="Deleting…"
        onConfirm={() => (confirmDelete ? deleteThread(confirmDelete) : Promise.resolve(false))}
        destructive
      />
    </div>
  );
}
