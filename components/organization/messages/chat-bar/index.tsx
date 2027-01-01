import Image from "next/image";
import Button from "@/components/common/button";

interface ChatBarProps {
  icon: string;
  title: string;
  body: string;
  closeLabel: string;
  onClose: () => void;
}

// Figma 1404:12260 / 1404:12270: the pinned message under the chat header and the "Reply to …" bar over the composer.
// A 64px band on 6% white: a 24px icon, the title over the one-line message, and × at the end.
export default function ChatBar({ icon, title, body, closeLabel, onClose }: ChatBarProps) {
  return (
    <div className="shrink-0 h-16 flex items-center gap-3 px-4 sm:px-6 py-3 bg-[#ffffff0f]">
      <Image src={icon} alt="" width={24} height={24} className="size-6 shrink-0" />
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span className="truncate text-sm font-medium leading-4 text-white">{title}</span>
        <span className="truncate text-sm leading-5 text-[#ffffffb3]">{body}</span>
      </div>
      <Button
        variant="text"
        size="icon"
        icon={<Image src="/icons/icon-x-white-24.svg" alt="" width={24} height={24} />}
        onClick={onClose}
        aria-label={closeLabel}
        className="cursor-pointer size-6 shrink-0 rounded-[4px] hover:opacity-80"
      />
    </div>
  );
}
