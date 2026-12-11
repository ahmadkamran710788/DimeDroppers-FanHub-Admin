"use client";

import ConfirmBlock from "@/components/organization/fanhub-ai/blocks/confirm-block";
import FallbackCard from "@/components/organization/fanhub-ai/blocks/fallback-card";
import LinkBlock from "@/components/organization/fanhub-ai/blocks/link-block";
import ListCard, { type RequestPicks } from "@/components/organization/fanhub-ai/blocks/list-card";
import OptionsBlock from "@/components/organization/fanhub-ai/blocks/options-block";
import ReceiptBlock from "@/components/organization/fanhub-ai/blocks/receipt-block";
import RecordCard from "@/components/organization/fanhub-ai/blocks/record-card";
import AgentAvatar from "@/components/organization/fanhub-ai/agent-avatar";
import RichText from "@/components/organization/fanhub-ai/rich-text";
import SuggestionChips from "@/components/organization/fanhub-ai/suggestion-chips";
import { config } from "@/config";
import { KEYWORD_FALLBACK_TEXT, STATE_STYLE } from "@/components/organization/fanhub-ai/data";
import { formatBubbleTime } from "@/components/organization/messages/helpers";
import MessageBubble from "@/components/organization/sponsor-messages/message-bubble";
import type {
  AgentOption,
  Block,
  OptionsBlock as OptionsBlockData,
  OrgListData,
  OrgRecordData,
  OrgRecordPreviewData,
  ThreadMessage,
} from "@/utils/types/organiser-agent";
import { cn } from "@/utils/cn";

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
  // The reply lists the changes its confirmation covers.
  listsChanges: boolean;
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
  listsChanges,
}: BlockActions & BlockContext & { block: Block }) {
  switch (block.type) {
    case "text":
      return (
        <p className="text-sm sm:text-[15px] leading-[1.6] text-white whitespace-pre-line break-words">
          <RichText text={block.text} />
        </p>
      );
    case "card":
      if (block.template === "ORG_LIST") {
        const data = block.data as unknown as OrgListData;
        return (
          <ListCard
            data={data}
            onAsk={active ? onAsk : undefined}
            picks={active && data.kind === "requests" ? requestPicks : null}
            hideEmpty={hasText}
          />
        );
      }
      if (block.template === "ORG_RECORD_PREVIEW" || block.template === "ORG_RECORD") {
        return <RecordCard data={block.data as unknown as OrgRecordPreviewData | OrgRecordData} />;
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
    case "confirm":
      return (
        <ConfirmBlock
          block={block}
          active={active}
          expired={expiredTokens.has(block.token)}
          onAnswer={onAnswer}
          hideSummary={listsChanges}
        />
      );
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

// One message of the thread: the organiser's on the right; the agent's on the left, its first text block as
// the bubble (the message's `text` repeats it) and every other block under it.
export default function AgentMessage({ message, ...actions }: AgentMessageProps) {
  const time = formatBubbleTime(message.createdAt);
  if (message.role === "USER") return <MessageBubble side="org" who="You" time={time} text={message.text ?? ""} />;

  const blocks = Array.isArray(message.blocks) ? message.blocks : [];
  const textIndex = blocks.findIndex((b) => b.type === "text");
  const first = blocks[textIndex];
  const text = first?.type === "text" ? first.text : (message.text ?? "");
  const rest = blocks.filter((_, i) => i !== textIndex);
  const { picks, paired } = pairRequestChoices(rest, actions.onPickMany);
  const listsChanges = rest.some(
    (b) => b.type === "card" && b.template === "ORG_LIST" && (b.data as unknown as OrgListData).kind === "changes"
  );
  const status = message.state === "BLOCKED" || message.state === "FAILED" ? STATE_STYLE[message.state].label : null;
  // Developers only: this reply means the API answers with its keyword stand-in, not Claude.
  const keywordFallback = config.isDev && text.trim() === KEYWORD_FALLBACK_TEXT;

  return (
    <div className="self-start w-full flex items-start gap-3">
      <AgentAvatar className="mt-5" />
      <div className={cn("min-w-0 flex flex-col gap-1.5", rest.length > 0 ? "flex-1 max-w-[880px]" : "max-w-[640px]")}>
        <span className="text-[11px] text-white/50">{`${AGENT_NAME} · ${time}`}</span>
        {/* The whole reply in one bubble: what the agent says, then its cards, choices and follow-ups. */}
        <div className="min-w-0 flex flex-col gap-3.5 rounded-2xl rounded-tl-sm border border-[#8b6dff]/35 bg-[#231c40] px-4 py-3.5 sm:px-5 sm:py-4">
          {text && (
            <p className="text-sm sm:text-[15px] leading-[1.6] text-white whitespace-pre-line break-words">
              <RichText text={text} />
            </p>
          )}
          {rest.map((block, i) => (
            <BlockView
              key={`${block.type}-${i}`}
              block={block}
              requestPicks={picks}
              pairedOptions={paired}
              hasText={!!text.trim()}
              listsChanges={listsChanges}
              {...actions}
            />
          ))}
          {keywordFallback && (
            <p className="rounded-[6px] bg-[#3d2a12] px-3 py-1.5 text-[11px] text-[#ffc999]">
              Dev: the API is answering with its keyword stand-in, not Claude (ASSISTANT_ORGANISER_MODEL_PROVIDER isn’t
              claude on the server).
            </p>
          )}
        </div>
        {status && <span className="text-[11px] text-white/50">{status}</span>}
      </div>
    </div>
  );
}
