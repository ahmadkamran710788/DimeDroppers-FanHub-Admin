"use client";

import { Fragment, type RefObject } from "react";
import Image from "next/image";
import Button from "@/components/common/button";
import FloatingPanel, { MENU_ITEM } from "@/components/common/floating-panel";
import { cn } from "@/utils/cn";

export type MessageAction = "reply" | "pin" | "copy" | "forward" | "select" | "delete";

const ACTIONS: { key: MessageAction; label: string; icon: string }[] = [
  { key: "reply", label: "Reply", icon: "/icons/menu/reply.svg" },
  { key: "pin", label: "Pin", icon: "/icons/menu/pin.svg" },
  { key: "copy", label: "Copy Text", icon: "/icons/menu/copy.svg" },
  { key: "forward", label: "Forward", icon: "/icons/menu/forward.svg" },
  { key: "select", label: "Select", icon: "/icons/menu/select.svg" },
  { key: "delete", label: "Delete", icon: "/icons/menu/trash.svg" },
];

// Figma 1404:12070's quick reactions.
export const REACTIONS = ["❤️", "🤣", "😢", "👍", "🥰", "🔥"] as const;

// Figma's dark panel look (FloatingPanel's), for the reactions bar and the menu drawn as two boxes.
const PANEL = "bg-[#1c1c22] border border-[#ffffff1f] shadow-[0px_8px_24px_0px_#00000066]";

interface MessageMenuProps {
  anchorRef: RefObject<HTMLElement | null>;
  // The org's own message sits on the right, so its menu lines up with the bubble's right edge.
  own: boolean;
  onClose: () => void;
  onReact: (emoji: string) => void;
  onMoreReactions: () => void;
  onAction: (action: MessageAction) => void;
}

// Figma 7.6 "Message actions" (1374:11121): the reactions bar (six emoji and "More reactions") 8px over the 248px menu
// (Reply, Pin, Copy Text, Forward, Select, then Delete under a rule), floating by the chosen message.
export default function MessageMenu({ anchorRef, own, onClose, onReact, onMoreReactions, onAction }: MessageMenuProps) {
  const pick = (run: () => void) => () => {
    onClose();
    run();
  };

  return (
    <FloatingPanel
      anchorRef={anchorRef}
      onClose={onClose}
      align={own ? "end" : "start"}
      offset={9}
      className={cn("p-0 bg-transparent border-0 rounded-none shadow-none overflow-visible gap-2", own ? "items-end" : "items-start")}
    >
      <div role="group" aria-label="React" className={cn(PANEL, "flex items-center px-2 py-1 rounded-[24px]")}>
        {REACTIONS.map((emoji) => (
          <Button
            key={emoji}
            variant="text"
            size="icon"
            icon={<span className="text-[28px] leading-9">{emoji}</span>}
            aria-label={`React ${emoji}`}
            onClick={pick(() => onReact(emoji))}
            className="cursor-pointer hover:bg-white/[0.06] size-10"
          />
        ))}
        <Button
          variant="text"
          size="icon"
          icon={<Image src="/icons/icon-row-expand.svg" alt="" width={18} height={18} className="size-[18px]" />}
          aria-label="More reactions"
          onClick={pick(onMoreReactions)}
          className="cursor-pointer ml-1 bg-[#ffffff1f] hover:bg-white/20 size-8"
        />
      </div>
      <div role="menu" aria-label="Message actions" className={cn(PANEL, "w-[248px] max-w-[calc(100vw-16px)] p-2 rounded-[12px] flex flex-col gap-1")}>
        {ACTIONS.map((a) => (
          <Fragment key={a.key}>
            {a.key === "delete" && <div role="separator" className="h-px shrink-0 bg-[#ffffff14]" />}
            <Button
              variant="text"
              role="menuitem"
              label={a.label}
              icon={<Image src={a.icon} alt="" width={18} height={18} className="size-[18px] shrink-0" />}
              iconFit
              onClick={pick(() => onAction(a.key))}
              className={cn(MENU_ITEM, "cursor-pointer justify-start gap-3 hover:bg-white/[0.06]", a.key === "delete" ? "text-[#f05c5c] hover:text-[#f05c5c]" : "hover:text-white")}
            />
          </Fragment>
        ))}
      </div>
    </FloatingPanel>
  );
}
