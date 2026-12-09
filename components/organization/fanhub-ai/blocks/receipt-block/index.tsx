import { Check } from "lucide-react";

interface ReceiptBlockProps {
  summary: string;
}

// The "done" box after a confirmed change.
export default function ReceiptBlock({ summary }: ReceiptBlockProps) {
  return (
    <div role="status" className="w-full flex items-center gap-3 rounded-[12px] border border-[#a3e3a5]/25 bg-[#1d3a1e] px-3.5 py-3">
      <span className="size-7 shrink-0 rounded-full bg-[#a3e3a5] text-[#1d3a1e] flex items-center justify-center">
        <Check className="size-4" strokeWidth={3} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex flex-col">
        <span className="text-sm font-semibold text-[#d6f5d7]">Done</span>
        <span className="text-xs text-[#a3e3a5] break-words">{summary}</span>
      </span>
    </div>
  );
}
