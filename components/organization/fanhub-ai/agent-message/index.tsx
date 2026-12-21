"use client";

import type { ReactNode } from "react";
import AgentAvatar from "@/components/organization/fanhub-ai/agent-avatar";
import CardFrame from "@/components/organization/fanhub-ai/card-frame";
import ConfirmBlock from "@/components/organization/fanhub-ai/blocks/confirm-block";
import FallbackCard from "@/components/organization/fanhub-ai/blocks/fallback-card";
import LinkBlock from "@/components/organization/fanhub-ai/blocks/link-block";
import ListCard, { type RequestPicks } from "@/components/organization/fanhub-ai/blocks/list-card";
import OptionsBlock from "@/components/organization/fanhub-ai/blocks/options-block";
import ReceiptBlock from "@/components/organization/fanhub-ai/blocks/receipt-block";
import RecordCard from "@/components/organization/fanhub-ai/blocks/record-card";
import RichText from "@/components/organization/fanhub-ai/rich-text";
import SuggestionChips from "@/components/organization/fanhub-ai/suggestion-chips";
import UserMessage from "@/components/organization/fanhub-ai/user-message";
import { config } from "@/config";
import { KEYWORD_FALLBACK_TEXT, STATE_STYLE, formatStamp } from "@/components/organization/fanhub-ai/data";
import type {
  AgentOption,
  Block,
  ConfirmBlock as ConfirmBlockData,
  OptionsBlock as OptionsBlockData,
  OrgListData,
  OrgRecordData,
  OrgRecordPreviewData,
  ThreadMessage,
} from "@/utils/types/organiser-agent";

export const AGENT_NAME = "FanHub AI";

interface BlockActions {
  // The newest reply, with nothing due: its options and confirmation can be used.
  active: boolean;
  expiredTokens: ReadonlySet<string>;
  onPick: (option: AgentOption) => void;
  // Several choices sent together with one of their buttons ("Accept" two requests at once).
  onPickMany: (optionIds: string[], actionId: string | null, text: string) => void;
  onAnswer: (token: string, decision: "CONFIRM" | "CANCEL") => Promise<boolean>;
  // Sends a message for the organiser: a card button ("Assign videographer", "Accept") or a suggestion.
  onAsk: (text: string) => void;
  // The organiser's next message, if any: the option it names shows as the one picked.
  answer?: string | null;
}

interface BlockContext {
  // The requests list's choices, when this reply offers them: answered from the list, not a block of their own.
  requestPicks: RequestPicks | null;
  pairedOptions: OptionsBlockData | null;
  // The reply has text, which already says when a list is empty.
  hasText: boolean;
  // The reply's confirmation, shown on the card of the change it confirms (Figma 8.3), or null.
  footer: ReactNode;
  // The confirmation already sits on a card.
  confirmOnCard: boolean;
}

// The agent's text in Figma's reply bubble: #ffffff0f, 16px across and 12px down, 16px corners but the top
// left's 4px, Regular 16/24, as wide as the conversation.
function Bubble({ text }: { text: string }) {
  return (
    <p className="w-full px-4 py-3 rounded-[16px] rounded-tl-[4px] bg-[#ffffff0f] text-base leading-6 text-white whitespace-pre-line break-words">
      <RichText text={text} />
    </p>
  );
}

// One block under the reply's text, in the order the agent sent them.
function BlockView({
  block,
  active,
  expiredTokens,
  onPick,
  onPickMany,
  onAnswer,
  onAsk,
  answer,
  requestPicks,
  pairedOptions,
  hasText,
  footer,
  confirmOnCard,
}: BlockActions & BlockContext & { block: Block }) {
  switch (block.type) {
    case "text":
      return <Bubble text={block.text} />;
    case "card":
      if (block.template === "ORG_LIST") {
        const data = block.data as unknown as OrgListData;
        return (
          <ListCard
            data={data}
            onAsk={active ? onAsk : undefined}
            picks={active && data.kind === "requests" ? requestPicks : null}
            hideEmpty={hasText}
            footer={footer}
          />
        );
      }
      if (block.template === "ORG_RECORD_PREVIEW" || block.template === "ORG_RECORD") {
        return <RecordCard data={block.data as unknown as OrgRecordPreviewData | OrgRecordData} footer={footer} />;
      }
      return <FallbackCard template={block.template} data={block.data} />;
    case "options":
      // The requests list shows these (with their checkboxes while they can be answered).
      if (block === pairedOptions) return null;
      return (
        <OptionsBlock
          options={block.options}
          multiple={block.multiple === true}
          actions={block.actions}
          active={active}
          answer={answer}
          onPick={onPick}
          onPickMany={onPickMany}
        />
      );
    case "confirm": {
      if (confirmOnCard) return null;
      const content = (
        <ConfirmBlock block={block} active={active} expired={expiredTokens.has(block.token)} onAnswer={onAnswer} />
      );
      // No card lists the change: the summary and buttons get a card of their own.
      return <CardFrame title="To confirm">{content}</CardFrame>;
    }
    case "receipt":
      return <ReceiptBlock summary={block.summary} />;
    case "suggestions":
      // Follow-ups only make sense under the newest reply.
      return active && Array.isArray(block.suggestions) ? <SuggestionChips suggestions={block.suggestions} onPick={onAsk} /> : null;
    case "fanhub_link":
    case "external_link":
      return <LinkBlock block={block} />;
    default:
      return null;
  }
}

interface AgentMessageProps extends BlockActions {
  message: ThreadMessage;
}

// "Any requests waiting?" sends the requests twice: as a requests list, and as choices to tick with Accept /
// Reject ("pick-<request id>"). Paired, the list carries the checkboxes and buttons and the choices aren't repeated.
function pairRequestChoices(blocks: Block[], onPickMany: BlockActions["onPickMany"]) {
  const choices = blocks.find(
    (b): b is OptionsBlockData => b.type === "options" && b.multiple === true && (b.actions?.length ?? 0) > 0
  );
  const ids = new Set(
    blocks.flatMap((b) =>
      b.type === "card" && b.template === "ORG_LIST" && (b.data as unknown as OrgListData).kind === "requests"
        ? ((b.data as unknown as OrgListData).items ?? []).map((item) => `pick-${String(item.id)}`)
        : []
    )
  );
  if (!choices || ids.size === 0 || !choices.options.every((o) => ids.has(o.id))) return { picks: null, paired: null };
  const picks: RequestPicks = {
    options: Object.fromEntries(choices.options.map((o) => [o.id, o])),
    actions: choices.actions ?? [],
    onPickMany,
  };
  return { picks, paired: choices };
}

// The card a confirmation belongs on: the last preview of a change, or the list of the changes it covers.
const confirmHost = (blocks: Block[]) =>
  blocks.findLastIndex(
    (b) =>
      b.type === "card" &&
      (b.template === "ORG_RECORD_PREVIEW" ||
        (b.template === "ORG_LIST" && (b.data as unknown as OrgListData).kind === "changes"))
  );

// One message of the thread. The organiser's sits on the right (Figma "Message · you"). The agent's (Figma
// "Message · FanHub AI") runs the conversation's width: its "FanHub AI · Dec 8, 5:08 PM" line, its first text block
// in the bubble (the message's `text` repeats it), then every other block 8px apart.
export default function AgentMessage({ message, ...actions }: AgentMessageProps) {
  const time = formatStamp(message.createdAt);
  if (message.role === "USER") return <UserMessage text={message.text ?? ""} time={time} />;

  const blocks = Array.isArray(message.blocks) ? message.blocks : [];
  const textIndex = blocks.findIndex((b) => b.type === "text");
  const first = blocks[textIndex];
  const text = first?.type === "text" ? first.text : (message.text ?? "");
  const rest = blocks.filter((_, i) => i !== textIndex);
  const { picks, paired } = pairRequestChoices(rest, actions.onPickMany);
  const confirm = rest.find((b): b is ConfirmBlockData => b.type === "confirm") ?? null;
  const host = confirm ? confirmHost(rest) : -1;
  const footer =
    confirm && host >= 0 ? (
      <ConfirmBlock
        block={confirm}
        active={actions.active}
        expired={actions.expiredTokens.has(confirm.token)}
        onAnswer={actions.onAnswer}
        // The card already lists what changes.
        hideSummary
      />
    ) : null;
  const status = message.state === "BLOCKED" || message.state === "FAILED" ? STATE_STYLE[message.state].label : null;
  // Developers only: this reply means the API answers with its keyword stand-in, not Claude.
  const keywordFallback = config.isDev && text.trim() === KEYWORD_FALLBACK_TEXT;

  return (
    <div className="w-full flex flex-col items-start gap-2">
      <AgentAvatar label={`${AGENT_NAME} · ${time}`} />
      {text && <Bubble text={text} />}
      {rest.map((block, i) => (
        <BlockView
          key={`${block.type}-${i}`}
          block={block}
          requestPicks={picks}
          pairedOptions={paired}
          hasText={!!text.trim()}
          footer={i === host ? footer : null}
          confirmOnCard={host >= 0}
          {...actions}
        />
      ))}
      {keywordFallback && (
        <p className="rounded-[6px] bg-[#3d2a12] px-3 py-1.5 text-[11px] text-[#ffc999]">
          Dev: the API is answering with its keyword stand-in, not Claude (ASSISTANT_ORGANISER_MODEL_PROVIDER isn’t
          claude on the server).
        </p>
      )}
      {status && <span className="text-xs leading-[19px] text-[#ffffff80]">{status}</span>}
    </div>
  );
}
