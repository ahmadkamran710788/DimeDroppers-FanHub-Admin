import Button from "@/components/common/button";

interface SelectionFooterProps {
  count: number;
  onCancel: () => void;
  onForward: () => void;
  onDelete: () => void;
}

// Figma 1404:12354: while messages are picked the composer gives way to "2 messages selected" with Cancel (bare text),
// Forward (glass) and Delete (#e9002f), 16px apart. On phones the count goes over the buttons.
export default function SelectionFooter({ count, onCancel, onForward, onDelete }: SelectionFooterProps) {
  return (
    <div className="shrink-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 px-4 py-3 sm:px-6 sm:py-4 border-t border-[#ffffff14]">
      <span aria-live="polite" className="flex-1 min-w-0 text-base font-medium leading-6 text-white">
        {`${count} ${count === 1 ? "message" : "messages"} selected`}
      </span>
      <div className="flex items-center gap-4 max-sm:justify-end">
        <Button variant="text" label="Cancel" onClick={onCancel} className="cursor-pointer min-w-0 text-base font-medium leading-6 text-white" />
        <Button variant="glass" label="Forward" onClick={onForward} disabled={count === 0} className="px-6" />
        <Button variant="danger" label="Delete" onClick={onDelete} disabled={count === 0} className="min-w-0 px-6 bg-[#e9002f] leading-6" />
      </div>
    </div>
  );
}
