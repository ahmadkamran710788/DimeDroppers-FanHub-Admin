import AgentAvatar from "@/components/organization/fanhub-ai/agent-avatar";
import { cn } from "@/utils/cn";

// What the agent is likely looking at, from the organiser's question; the first that matches.
const TOPICS: [RegExp, string][] = [
  [/request|scorekeeper|videographer|official/i, "Looking at requests and officials…"],
  [/ticket|order|sold|sales|scan/i, "Looking at your tickets…"],
  [/donat|fundrais|campaign|raised|goal/i, "Checking your fundraising…"],
  [/vote|predict|challenge|engag|fan wall|recogni/i, "Checking fan engagement…"],
  [/team|player|roster|coach|parent|follower/i, "Looking at your teams…"],
  [/game|schedule|match|tomorrow|today|week|tonight|score/i, "Checking your schedule…"],
  [/sponsor|activation|booth/i, "Looking at your sponsors…"],
  [/message|post|announce|tell/i, "Drafting that for you…"],
];

const labelFor = (question: string | null) => TOPICS.find(([words]) => question && words.test(question))?.[1] ?? "Working on it…";

interface ThinkingIndicatorProps {
  // The organiser's message the reply is for.
  question: string | null;
  className?: string;
}

// Shown while a reply is due, in the reply's own place (Figma's meta line and bubble): three pulsing dots and
// what the agent is probably doing.
export default function ThinkingIndicator({ question, className }: ThinkingIndicatorProps) {
  return (
    <div role="status" className={cn("w-full flex flex-col items-start gap-2", className)}>
      <AgentAvatar label="FanHub AI" />
      <span className="flex items-center gap-3 px-4 py-3 rounded-[16px] rounded-tl-[4px] bg-[#ffffff0f] text-base leading-6 text-[#ffffffb3]">
        <span className="flex gap-1" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-white/70 animate-pulse" />
          <span className="size-1.5 rounded-full bg-white/70 animate-pulse [animation-delay:200ms]" />
          <span className="size-1.5 rounded-full bg-white/70 animate-pulse [animation-delay:400ms]" />
        </span>
        {labelFor(question)}
      </span>
    </div>
  );
}
