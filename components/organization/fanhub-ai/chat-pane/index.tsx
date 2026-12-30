"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, CircleAlert, Clock, Power } from "lucide-react";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import RowActionsMenu from "@/components/common/row-actions-menu";
import Textarea from "@/components/common/textarea";
import AgentMessage from "@/components/organization/fanhub-ai/agent-message";
import { MESSAGE_MAX_CHARS } from "@/components/organization/fanhub-ai/data";
import { agentMessageSchema } from "@/components/organization/fanhub-ai/schema";
import ThinkingIndicator from "@/components/organization/fanhub-ai/thinking-indicator";
import WelcomeScreen from "@/components/organization/fanhub-ai/welcome-screen";
import type { TurnNotice } from "@/components/organization/fanhub-ai/use-agent-thread";
import UserMessage from "@/components/organization/fanhub-ai/user-message";
import { cn } from "@/utils/cn";
import { useIsPhone } from "@/utils/use-is-phone";
import { validateAndSetErrors } from "@/utils/validation";
import type { AgentOption, AgentPick, Thread } from "@/utils/types/organiser-agent";

interface ChatPaneProps {
  // null for a new chat (made with its first message).
  thread: Thread | null;
  title: string;
  loading: boolean;
  loadError: string | null;
  // A reply is due in this chat.
  waiting: boolean;
  notice: TurnNotice | null;
  // The organiser's message until the thread has it.
  outgoing: string | null;
  expiredTokens: ReadonlySet<string>;
  // The agent is switched off in the settings.
  agentOff: boolean;
  onSend: (text: string, pick?: AgentPick | null) => Promise<boolean>;
  onAnswer: (token: string, decision: "CONFIRM" | "CANCEL") => Promise<boolean>;
  onRefresh: () => void;
  // Sends a message the agent couldn't run again (offered when `canRetry`).
  canRetry: boolean;
  onRetry: () => void;
  // Left out for a new chat.
  onDelete?: () => void;
  // Back to the chats list (phones and tablets).
  onBack: () => void;
  onOpenSettings: () => void;
  className?: string;
}

// The open chat with the agent: its messages and cards, what's happening with the reply that's due, and the box
// to write in.
export default function ChatPane({
  thread,
  title,
  loading,
  loadError,
  waiting,
  notice,
  outgoing,
  expiredTokens,
  agentOff,
  onSend,
  onAnswer,
  onRefresh,
  canRetry,
  onRetry,
  onDelete,
  onBack,
  onOpenSettings,
  className,
}: ChatPaneProps) {
  const [draft, setDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const isPhone = useIsPhone();
  const listRef = useRef<HTMLDivElement>(null);

  const messages = thread?.messages ?? [];
  const lastAssistant = messages.findLastIndex((m) => m.role === "ASSISTANT");
  const busy = waiting || sending;
  const empty = !loading && !loadError && messages.length === 0 && !outgoing;

  // Keep the newest message in view as messages, the reply that's due and its notices come in.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [thread?.id, messages.length, outgoing, waiting, notice]);

  // Set at once (state lags a render), so a double click or Enter + click sends the message only once.
  const lockRef = useRef(false);

  // The box empties once the message has gone; on a failure it keeps the text to send again.
  async function submit(text: string, pick: AgentPick | null = null) {
    setSending(true);
    const sent = await onSend(text, pick);
    setSending(false);
    return sent;
  }

  async function sendDraft() {
    if (busy || agentOff || lockRef.current) return;
    lockRef.current = true;
    try {
      if (!(await validateAndSetErrors(agentMessageSchema, { text: draft }, setErrors))) return;
      if (await submit(draft.trim())) setDraft("");
    } finally {
      lockRef.current = false;
    }
  }

  // A picked option sends its label with its id, ticked ones their ids with the button pressed; a card button,
  // suggestion or shortcut sends its text.
  const send = async (text: string, pick: AgentPick | null = null) => {
    if (busy || agentOff || lockRef.current) return;
    lockRef.current = true;
    try {
      await submit(text, pick);
    } finally {
      lockRef.current = false;
    }
  };
  const pick = (option: AgentOption) => void send(option.label, { optionId: option.id });
  const pickMany = (optionIds: string[], actionId: string | null, text: string) =>
    void send(text, { optionIds, actionId });
  const ask = (text: string) => void send(text);

  // The question the reply that's due is for, so the indicator can say what the agent is looking at.
  const question = outgoing ?? messages.findLast((m) => m.role === "USER")?.text ?? null;

  return (
    <section aria-label={title} className={cn("min-w-0 min-h-0 flex flex-col", className)}>
      {/* Figma "Chat header": the open chat's title (Medium 16/24, cut with "…") and its ⋮ menu, 16px in. */}
      <div className="shrink-0 flex items-center gap-3 p-4 border-b border-[#ffffff14]">
        <Button
          variant="text"
          size="icon"
          icon={<ArrowLeft className="size-6" strokeWidth={2} />}
          aria-label="Back to chats"
          onClick={onBack}
          className="xl:hidden size-6 rounded-[4px] text-white hover:bg-white/10"
        />
        <h3 className="min-w-0 flex-1 text-base font-medium leading-6 text-white truncate">{title}</h3>
        {onDelete && (
          <RowActionsMenu
            items={[{ label: "Delete chat", variant: "destructive", onSelect: onDelete }]}
            ariaLabel="Chat actions"
            trigger={<Image src="/icons/icon-more.svg" alt="" width={24} height={24} className="size-6" />}
            className="size-6 p-0 rounded-[4px] border-0 bg-transparent shadow-none hover:bg-white/10"
          />
        )}
      </div>

      {/* Figma "Messages": 24px in (the 8px scrollbar gutter takes 8 of the right 24), messages 24px apart and
          kept at the bottom while they don't fill it. */}
      <div ref={listRef} className="panel-scrollbar max-sm:no-scrollbar flex-1 min-h-0 overflow-y-auto p-4 sm:pl-6 sm:pr-4 sm:py-6">
        <div className="min-h-full flex flex-col justify-end gap-6">
        {loading ? (
          <Loader className="m-auto" />
        ) : loadError && !thread ? (
          <div className="m-auto flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-white/60">{loadError}</p>
            <Button size="sm" label="Try again" onClick={onRefresh} className="h-9 px-4 text-sm" />
          </div>
        ) : empty ? (
          <WelcomeScreen onPick={ask} disabled={busy || agentOff} />
        ) : (
          <>
            {messages.map((message, index) => (
              <AgentMessage
                key={message.id}
                message={message}
                answer={messages[index + 1]?.role === "USER" ? (messages[index + 1].text ?? null) : null}
                active={index === lastAssistant && !busy && !agentOff}
                expiredTokens={expiredTokens}
                onPick={pick}
                onPickMany={pickMany}
                onAnswer={onAnswer}
                onAsk={ask}
              />
            ))}
            {outgoing && <UserMessage text={outgoing} time="Sending…" className="opacity-70" />}
            {waiting && <ThinkingIndicator question={question} />}
            {notice?.kind === "late" && (
              <div className="self-start flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[8px] border border-dashed border-white/30 px-4 py-2 text-xs text-white/70">
                <span className="flex items-center gap-2">
                  <Clock className="size-3.5" aria-hidden="true" />
                  Still working. The reply will appear here when it’s ready.
                </span>
                <Button variant="text" size="sm" label="Check again" onClick={onRefresh} className="text-xs text-[#b9a6ff]" />
              </div>
            )}
            {notice?.kind === "failed" && (
              <div
                role="alert"
                className="self-start flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[8px] bg-[#3d1717] px-4 py-2 text-xs text-[#ff9c9c]"
              >
                <span className="flex items-start gap-2">
                  <CircleAlert className="size-3.5 shrink-0 mt-px" aria-hidden="true" />
                  {notice.error ?? "That didn’t go through. Please try again."}
                </span>
                {canRetry && !agentOff && (
                  <Button
                    variant="text"
                    size="sm"
                    label="Try again"
                    onClick={onRetry}
                    disabled={busy}
                    className="text-xs text-white hover:text-white/80"
                  />
                )}
              </div>
            )}
          </>
        )}
        </div>
      </div>

      {/* Figma "Composer": the message field and the 48px send button 16px apart, 24px across and 16px down. */}
      <div className="shrink-0 border-t border-[#ffffff14] px-4 py-3 sm:px-6 sm:py-4">
        {agentOff ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm text-white/60">
              <Power className="size-4 shrink-0" aria-hidden="true" />
              Your agent is turned off. Turn it on to send it messages.
            </p>
            <Button size="sm" variant="outline" label="Agent settings" onClick={onOpenSettings} className="h-9 px-4 text-sm" />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-end gap-4 max-sm:gap-3">
              <Textarea
                label="Message"
                name="organiser-agent-message"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (errors.text) setErrors({});
                }}
                onKeyDown={(e) => {
                  // Enter sends; Shift+Enter adds a new line.
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void sendDraft();
                  }
                }}
                // The example would take four lines of a phone's screen.
                placeholder={isPhone ? "Ask your agent" : `Ask your agent, e.g. "Move Friday's boys basketball game to 7 PM"`}
                rows={1}
                maxLength={MESSAGE_MAX_CHARS}
                error={errors.text}
                showCounter={draft.length > MESSAGE_MAX_CHARS - 200}
                labelClassName="sr-only"
                // Figma "Message input": 48px with its 2px border, Medium 16/24, the hint at 60%; it grows with a
                // longer message up to five lines.
                fieldClassName="block min-h-12 max-h-[148px] py-[10px] leading-6 [field-sizing:content] placeholder:text-midnight-navy/60 shadow-[inset_0px_1px_0px_0px_#ffffff29]"
                disabled={loading}
                className="flex-1 min-w-0 gap-0"
              />
              <Button
                variant="cta"
                size="icon"
                icon={<Image src="/icons/icon-send.svg" alt="" width={24} height={24} className="size-6" />}
                aria-label="Send message"
                onClick={() => void sendDraft()}
                disabled={busy || loading}
                className="size-12 rounded-[8px]"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
