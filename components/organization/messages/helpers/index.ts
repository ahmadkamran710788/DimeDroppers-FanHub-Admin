import type { OrgChatMessage, OrgConversation } from "@/components/organization/messages/types";

// Figma 7.1–7.4's 40px avatar: a 12% white circle with Semi Bold 16/24 initials (added to ContactAvatar's own).
export const CHAT_AVATAR = "bg-[#ffffff1f] text-base leading-6";

// A group shows its title; a direct chat the fan's name.
export const conversationName = (c: OrgConversation) =>
  c.type === "GROUP" ? c.title || "Group" : (c.participants[0]?.fan.name ?? "Conversation");

const isToday = (date: Date) => date.toDateString() === new Date().toDateString();
const time = (date: Date) => date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// Chats list: "4:25 PM" today, otherwise "Oct 12".
export const formatListTime = (iso: string) => {
  const date = new Date(iso);
  return isToday(date) ? time(date) : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// Under a bubble: "4:25 PM" today, otherwise "Oct 12, 4:25 PM".
export const formatBubbleTime = (iso: string) => {
  const date = new Date(iso);
  return isToday(date) ? time(date) : `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time(date)}`;
};

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
// Whole days between the date and today (0 = today, 1 = yesterday).
const daysAgo = (date: Date) => Math.round((startOfDay(new Date()) - startOfDay(date)) / 86_400_000);
const monthDay = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(date.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
  });

// "2:20 PM", the time alone (under a bubble, where a day separator above already gives the day).
export const formatTime = (iso: string) => time(new Date(iso));

// Communications chats list (Figma 7.1): "2:20 PM" today, "Yesterday", "Mon" within the week, else "Dec 3".
export const formatInboxTime = (iso: string) => {
  const date = new Date(iso);
  const days = daysAgo(date);
  if (days <= 0) return time(date);
  if (days === 1) return "Yesterday";
  if (days < 7) return date.toLocaleDateString("en-US", { weekday: "short" });
  return monthDay(date);
};

// The separator above a day's messages: "Today", "Yesterday", "Monday" within the week, else "Dec 3".
export const formatDayLabel = (iso: string) => {
  const date = new Date(iso);
  const days = daysAgo(date);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return date.toLocaleDateString("en-US", { weekday: "long" });
  return monthDay(date);
};

// Same calendar day (groups a chat's messages under one separator).
export const sameDay = (a: string, b: string) => startOfDay(new Date(a)) === startOfDay(new Date(b));

// Chats list subtitle: "You: …" for the org, the sender's first name in a group.
export const previewText = (c: OrgConversation) => {
  const m = c.lastMessage;
  if (!m) return "No messages yet";
  // An org message always has a body, so an empty one with no attachment was deleted by the fan.
  const text = m.body || (m.attachmentType ? "Attachment" : "Message deleted");
  const who = m.senderIsOrg ? "You" : c.type === "GROUP" ? m.sender?.name.split(" ")[0] : undefined;
  return who ? `${who}: ${text}` : text;
};

// The picture to show for a fan's attachment: the photo itself, or a video's thumbnail.
export const attachmentPreview = (m: OrgChatMessage) => {
  const isImage = m.attachmentMimeType?.startsWith("image/") || /IMAGE|PHOTO/i.test(m.attachmentType ?? "");
  return (isImage ? (m.attachmentThumbnailUrl ?? m.attachmentUrl) : m.attachmentThumbnailUrl) ?? null;
};
