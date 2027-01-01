"use client";

import Image from "next/image";
import RowActionsMenu from "@/components/common/row-actions-menu";
import { cn } from "@/utils/cn";
import type { ThreadSummary } from "@/utils/types/organiser-agent";

interface ThreadRowProps {
  thread: ThreadSummary;
  selected: boolean;
  onSelect: () => void;
  // Asks to delete this chat (the page confirms first).
  onDelete: () => void;
}

// Figma "Chat · …": one chat in the list, its title only (16px across, 8px down, a 16/24 line cut with "…").
// The open chat and the one under the pointer get a #ffffff0f fill and their ⋮ menu (to delete it); otherwise
// the menu takes no room, so the title runs to the row's end.
export default function ThreadRow({ thread, selected, onSelect, onDelete }: ThreadRowProps) {
  const title = thread.title || "New chat";
  return (
    <div
      className={cn(
        "group shrink-0 w-full flex items-center gap-3 pl-4 pr-2 rounded-[8px] transition-colors",
        selected ? "bg-[#ffffff14]" : "hover:bg-[#ffffff0f]"
      )}
    >
      {/* A clickable row (the chat's title), not an action button: it covers the row's padding too. */}
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        title={title}
        className="cursor-pointer min-w-0 flex-1 -ml-4 pl-4 py-2 text-left text-base leading-6 text-white truncate"
      >
        {title}
      </button>
      <RowActionsMenu
        items={[{ label: "Delete chat", variant: "destructive", onSelect: onDelete }]}
        ariaLabel={`Actions for ${title}`}
        trigger={<Image src="/icons/icon-more.svg" alt="" width={24} height={24} className="size-6" />}
        className={cn(
          "size-6 p-0 rounded-[4px] border-0 bg-transparent shadow-none hover:bg-white/10",
          // Kept while its menu is open, and for the keyboard once the row has focus.
          // Below xl it always shows: touch screens have no pointer to bring it up.
          !selected && "hidden max-xl:flex group-hover:flex group-focus-within:flex aria-expanded:flex"
        )}
      />
    </div>
  );
}
