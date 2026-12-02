import { cn } from "@/utils/cn";
import { CARD } from "@/components/sponsor/styles";
import { HOW_IT_WORKS } from "@/components/sponsor/affiliate-program/data";

// The program in four numbered steps (Overview and the Join screen).
export default function HowItWorks() {
  return (
    <ol aria-label="How it works" className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3.5">
      {HOW_IT_WORKS.map((step, i) => (
        <li key={step.title} className={cn(CARD, "rounded-[14px] p-[18px] flex flex-col gap-2")}>
          <span
            aria-hidden="true"
            className="size-8 rounded-full bg-[#2a2148] text-[#d9ccff] flex items-center justify-center font-bold"
          >
            {i + 1}
          </span>
          <span className="text-base font-bold">{step.title}</span>
          <span className="text-sm leading-[1.45] text-[#bdbdbd]">{step.text}</span>
        </li>
      ))}
    </ol>
  );
}
