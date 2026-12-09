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

// Shown while a reply is due: three pulsing dots and what the agent is probably doing.
export default function ThinkingIndicator({ question, className }: ThinkingIndicatorProps) {
  return (
    <div role="status" className={cn("self-start flex items-center gap-3", className)}>
      <AgentAvatar />
      <span className="flex items-center gap-2.5 rounded-full border border-dashed border-[#8b6dff]/55 px-4 py-2 text-xs text-[#d9ccff]">
        <span className="flex gap-1" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-[#d9ccff] animate-pulse" />
          <span className="size-1.5 rounded-full bg-[#d9ccff] animate-pulse [animation-delay:200ms]" />
          <span className="size-1.5 rounded-full bg-[#d9ccff] animate-pulse [animation-delay:400ms]" />
        </span>
        {labelFor(question)}
      </span>
    </div>
  );
}
