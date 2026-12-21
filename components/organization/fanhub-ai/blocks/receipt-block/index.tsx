import Image from "next/image";

interface ReceiptBlockProps {
  summary: string;
}

// Figma "Saved": the green line under a confirmed change's reply, an 18px check-circle 8px before
// "Saved · Goal $745 → $1,000" (Regular 12/19, #73e599).
export default function ReceiptBlock({ summary }: ReceiptBlockProps) {
  return (
    <p role="status" className="flex items-center gap-2 text-xs leading-[19px] text-[#73e599]">
      <Image src="/icons/icon-check-circle-saved.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" />
      <span className="min-w-0 break-words">{`Saved · ${summary}`}</span>
    </p>
  );
}
