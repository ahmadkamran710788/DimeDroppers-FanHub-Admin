import ContactAvatar from "@/components/organization/messages/contact-avatar";
import { CHAT_AVATAR, conversationName, formatInboxTime, previewText } from "@/components/organization/messages/helpers";
import type { OrgConversation } from "@/components/organization/messages/types";
import { cn } from "@/utils/cn";

interface ConversationRowProps {
  conversation: OrgConversation;
  onClick: () => void;
  // The chat open on the right (Figma 7.1 highlights it).
  active?: boolean;
  className?: string;
}

// One chat in the Communications list (Figma 7.1): avatar, name and time, team, last message, and the
// unread count when there is one.
export default function ConversationRow({ conversation: c, onClick, active = false, className }: ConversationRowProps) {
  const unread = c.unreadCount > 0;
  const at = c.lastMessageAt ?? c.createdAt;
  return (
    // A whole clickable row (avatar, text, badges), not an action button, so it stays a native <button>.
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={cn(
        "cursor-pointer w-full shrink-0 flex items-center gap-3 px-3 sm:px-4 py-3 rounded-[8px] text-left transition-colors",
        active ? "bg-[#ffffff14]" : "hover:bg-[#ffffff0a]",
        className
      )}
    >
      <ContactAvatar
        name={conversationName(c)}
        src={c.type === "DIRECT" ? c.participants[0]?.fan.avatarUrl : null}
        group={c.type === "GROUP"}
        className={CHAT_AVATAR}
      />
      <span className="flex-1 min-w-0 flex flex-col">
        <span className="flex items-start justify-between gap-2">
          <span className="min-w-0 truncate max-sm:line-clamp-2 max-sm:whitespace-normal max-sm:wrap-anywhere text-base font-semibold leading-6 text-white">{conversationName(c)}</span>
          <span className="shrink-0 text-sm leading-[19px] text-[#ffffff99]">{formatInboxTime(at)}</span>
        </span>
        {c.team && <span className="truncate text-sm leading-[19px] text-[#ffffff99]">{c.team.name}</span>}
        <span className="flex items-center gap-2">
          <span className={cn("flex-1 min-w-0 truncate text-sm leading-5", unread ? "font-medium text-white" : "text-[#ffffffcc]")}>
            {previewText(c)}
          </span>
          {unread && (
            <span className="shrink-0 min-w-5 h-5 px-1 rounded-full bg-error text-white text-[11px] font-bold leading-none flex items-center justify-center">
              {c.unreadCount}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}
