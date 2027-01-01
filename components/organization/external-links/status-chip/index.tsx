import StatusPill from "@/components/common/status-pill";

export type LinkStatus = "not-set" | "not-testable" | "checking" | "connected" | "failed" | "unsaved";

// Figma "Status chip": the label and its tint per state.
const CHIP: Record<LinkStatus, { label: string; color: string; text: string }> = {
  "not-set": { label: "Not set", color: "bg-[#ffffff1a]", text: "text-[#bfbfbf]" },
  "not-testable": { label: "Not testable", color: "bg-[#ffffff1a]", text: "text-[#bfbfbf]" },
  // Not in Figma: the moment a saved link is being checked on page load.
  checking: { label: "Checking…", color: "bg-[#ffffff1a]", text: "text-[#bfbfbf]" },
  connected: { label: "Connected", color: "bg-[#33cc7333]", text: "text-[#73e599]" },
  failed: { label: "Connection failed", color: "bg-[#f24d4d33]", text: "text-[#ff8080]" },
  unsaved: { label: "Unsaved changes", color: "bg-[#f5a82e33]", text: "text-[#ffc766]" },
};

// The state of one external link at the end of its card header (External Links 6.1–6.3): Figma's 24px chip with
// Inter Medium 14/16 text, centred in a 36px row so it lines up with the card title.
export default function StatusChip({ status }: { status: LinkStatus }) {
  const chip = CHIP[status];
  // On phones the card header is a column: the chip keeps its own width there.
  return (
    <span className="flex shrink-0 items-center max-sm:self-start sm:h-9">
      <StatusPill
        label={chip.label}
        color={chip.color}
        textClassName={`text-sm leading-4 ${chip.text}`}
        className="backdrop-blur-[52px]"
      />
    </span>
  );
}
