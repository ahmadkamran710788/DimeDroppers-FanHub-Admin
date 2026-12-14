import { cn } from "@/utils/cn";

type Tone = "positive" | "warning" | "negative" | "live" | "neutral";

// Words in a status, by how it reads to the organiser. Anything else is neutral.
const TONE_WORDS: [Tone, RegExp][] = [
  ["live", /\blive\b|in[ _]progress/i],
  ["negative", /reject|cancel|fail|declin|refund|block|error|overdue/i],
  ["warning", /pending|draft|wait|tentative|review|needs|scheduled|upcoming|paused|hold|invited|passed|expir|not assigned|not added|missing/i],
  ["positive", /active|confirm|accept|approv|paid|final|complete|done|open|success|publish|sent|added|saved|created|updated/i],
];

const TONE_STYLE: Record<Tone, string> = {
  positive: "bg-[#1d3a1e] text-[#a3e3a5] border-[#a3e3a5]/25",
  warning: "bg-[#3d2a12] text-[#ffc999] border-[#ffc999]/25",
  negative: "bg-[#3d1717] text-[#ff9c9c] border-[#ff9c9c]/25",
  live: "bg-[#FF34BF]/15 text-[#ff8ad9] border-[#FF34BF]/40",
  neutral: "bg-white/10 text-white/70 border-white/15",
};

// A change ("Rejected → Accepted") reads as the status it becomes.
export const statusTone = (status: string): Tone => {
  const now = status.split("→").pop() ?? status;
  return TONE_WORDS.find(([, words]) => words.test(now))?.[0] ?? "neutral";
};

// A code ("IN_PROGRESS", "final") → "In progress", "Final". Text the backend wrote for people, in mixed case
// ("Rejected → Accepted", "Active · end date passed"), shows as sent.
const readable = (status: string) => {
  if (/[a-z]/.test(status) && /[A-Z]/.test(status)) return status;
  const words = status.replace(/[_-]+/g, " ").trim().toLowerCase();
  return words ? words[0].toUpperCase() + words.slice(1) : status;
};

interface StatusChipProps {
  status: string;
  // Other words in the status's colour (e.g. a scorekeeper's name in green, "Not assigned" in amber).
  label?: string;
  className?: string;
}

// A record's status as a small coloured chip: green when done or active, amber while waiting, red when refused
// or cancelled, pink while live, grey otherwise.
export default function StatusChip({ status, label, className }: StatusChipProps) {
  const tone = statusTone(status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 h-5 px-2 rounded-full border text-[11px] font-medium whitespace-nowrap",
        TONE_STYLE[tone],
        className
      )}
    >
      {tone === "live" && <span className="size-1.5 rounded-full bg-[#FF34BF] animate-pulse" aria-hidden="true" />}
      {label ?? readable(status)}
    </span>
  );
}
