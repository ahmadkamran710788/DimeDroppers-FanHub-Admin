"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { Eye } from "lucide-react";
import Button from "@/components/common/button";
import Loader from "@/components/common/loader";
import type { MediaGame } from "@/components/organization/media/data";
import MediaEmpty from "@/components/organization/media/media-empty";
import { useEngageChat, type EngageMessage } from "@/components/organization/media/use-engage-chat";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

function MessageRow({ message }: { message: EngageMessage }) {
  const name = message.fan?.name || "Fan";
  return (
    <li className="flex gap-3">
      <span className="size-10 shrink-0 rounded-full bg-[#ffffff1f] flex items-center justify-center text-xs font-medium leading-4 text-white">
        {initials(name)}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-sm font-semibold leading-5 text-white">{name}</span>
          <span className="text-xs leading-[19px] text-[#ffffff99]">{when(message.createdAt)}</span>
        </div>
        <p className="rounded-[12px] rounded-tl-[4px] bg-[#ffffff0a] px-4 py-3 text-sm leading-5 text-white whitespace-pre-wrap break-words">
          {message.body}
        </p>
      </div>
    </li>
  );
}

function ApiChat({ gameId }: { gameId: string }) {
  const { messages, loading, error, hasMore, loadingOlder, loadOlder } = useEngageChat(gameId);
  const listRef = useRef<HTMLDivElement>(null);
  // Whether the view sits at the newest message, so a new one scrolls into view (but not while reading back).
  const atBottom = useRef(true);
  const lastId = useRef<string | undefined>(undefined);
  const heightBefore = useRef(0);

  // New messages at the bottom keep the view pinned there; older ones loaded above keep the reader's place.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const newest = messages[messages.length - 1]?.id;
    if (newest !== lastId.current) {
      if (atBottom.current) el.scrollTop = el.scrollHeight;
    } else if (heightBefore.current) {
      el.scrollTop += el.scrollHeight - heightBefore.current;
    }
    lastId.current = newest;
    heightBefore.current = 0;
  }, [messages]);

  useEffect(() => {
    if (!loading && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [loading]);

  if (loading) return <Loader className="m-10 self-center" />;
  if (error) return <MediaEmpty title="Couldn’t load the chat" description={error} />;
  // Figma 11.5 "No messages yet".
  if (messages.length === 0) return <MediaEmpty title="No messages yet" description="Fan chat for this game will show up here." />;

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-4">
      <p className="flex items-center gap-2 text-xs leading-[19px] text-[#ffffff99]">
        <Eye className="size-4 shrink-0" strokeWidth={1.5} />
        View only: fans&apos; public chat for this game, live. Private messages aren&apos;t shown.
      </p>
      <div
        ref={listRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
        }}
        className="panel-scrollbar flex-1 min-h-0 overflow-y-auto -mr-4 pr-2"
      >
        {hasMore && (
          <div className="flex justify-center pb-4">
            <Button
              variant="glass"
              size="compact"
              label={loadingOlder ? "Loading…" : "Load older messages"}
              disabled={loadingOlder}
              onClick={() => {
                heightBefore.current = listRef.current?.scrollHeight ?? 0;
                void loadOlder();
              }}
              className="px-4"
            />
          </div>
        )}
        <ul className="flex flex-col gap-4">
          {messages.map((m) => (
            <MessageRow key={m.id} message={m} />
          ))}
        </ul>
      </div>
    </div>
  );
}

// "Chat" tab: the game's public Engage Live chat, read-only. Sample games have no chat.
export default function GameChat({ game }: { game: MediaGame }) {
  if (!game.fromApi) return <MediaEmpty title="No messages yet" description="Fan chat for this game will show up here." />;
  return <ApiChat key={game.id} gameId={game.id} />;
}
