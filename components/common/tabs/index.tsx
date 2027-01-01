"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";

interface TabsProps<T extends string> {
  tabs: readonly T[];
  active: T;
  onChange: (tab: T) => void;
  // Optional text shown for a tab instead of the tab itself, so two tabs can share a label (told apart by a badge).
  labels?: Partial<Record<T, string>>;
  // Optional count shown after a tab label, as "Upcoming (22)".
  counts?: Partial<Record<T, number>>;
  // Optional pill beside a tab label (e.g. "NATIONAL").
  badges?: Partial<Record<T, string>>;
  // Optional icon before a tab label.
  icons?: Partial<Record<T, ReactNode>>;
  // Tabs that can't be opened yet (shown faded, e.g. a recap before the game is played).
  disabled?: Partial<Record<T, boolean>>;
  // "md": the page tab bar (Schedule's Upcoming / Past / All games): 24px label lines 8px under the bar's top.
  // "item": the same bar drawn with Figma's "Tab item" component (Volunteer Requests): labels 10px under the top
  // and #a8a8a8 when not open. "sm": the tighter bar inside a panel (an expanded game's Insights / Shop items /
  // Recap / Highlights): Regular 14/20 tabs, the open one Medium 12/16 as Figma 2.2 draws it, all top-aligned.
  // "card": the bar on a Team detail's tabs card (Figma 3.4): 34px tabs 10px under the top, 20px label lines.
  // "panel": the "Tab item" with 12px between label and underline (Communications' Players / Parents / Staff /
  // Followers, Figma 7.3): labels 6px under the bar's top.
  size?: "md" | "item" | "card" | "sm" | "panel";
  // Where the tabs don't fit, they scroll sideways: the open one is brought into view, and an edge with more tabs
  // past it fades out. On by default.
  scroll?: boolean;
  className?: string;
}

// Fades the scrolling bar's edges that have more tabs past them.
function fadeEdges(bar: HTMLDivElement) {
  const before = bar.scrollLeft > 1;
  const after = bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 1;
  bar.style.maskImage =
    before || after
      ? `linear-gradient(to right, ${before ? "transparent, #000 32px" : "#000 0"}, ${after ? "#000 calc(100% - 32px), transparent" : "#000 100%"})`
      : "";
}

// Figma's gradient underline under the open tab.
const UNDERLINE = {
  md: "linear-gradient(181.35769819940924deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)",
  item: "linear-gradient(185.32279187471642deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)",
  card: "linear-gradient(181.35769819940924deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)",
  panel: "linear-gradient(185.32279187471642deg, rgb(255, 52, 191) 12.48%, rgb(99, 139, 254) 100.02%)",
  sm: "linear-gradient(to right, #ff34bf, #638bfe)",
};

// Underlined tab bar with the gradient active indicator.
export default function Tabs<T extends string>({
  tabs,
  active,
  onChange,
  labels,
  counts,
  badges,
  icons,
  disabled,
  size = "md",
  scroll = true,
  className,
}: TabsProps<T>) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!scroll || !el) return;
    const show = () => {
      const open = el.querySelector<HTMLElement>('[aria-selected="true"]');
      // Not scrollIntoView, which would scroll the page too.
      if (open) el.scrollLeft = open.offsetLeft - (el.clientWidth - open.offsetWidth) / 2;
      fadeEdges(el);
    };
    show();
    const resized = new ResizeObserver(show);
    resized.observe(el);
    return () => resized.disconnect();
  }, [scroll, active]);
  const md = size === "md" || size === "item" || size === "card" || size === "panel";
  const item = size === "item" || size === "panel";
  const card = size === "card";
  return (
    <div
      ref={bar}
      role="tablist"
      onScroll={scroll ? (e) => fadeEdges(e.currentTarget) : undefined}
      className={cn(
        "relative flex items-end",
        // md: 44px bar, a 2px rule along its bottom that the open tab's underline covers.
        // sm: tabs 24px apart over a 1px rule.
        md ? "h-11 gap-2" : "items-start gap-6 border-b border-[#ffffff14]",
        scroll && "overflow-x-auto overflow-y-hidden no-scrollbar",
        scroll && md && "bg-[linear-gradient(#d9d9d92e,#d9d9d92e)] bg-[length:100%_2px] bg-bottom bg-no-repeat",
        className
      )}
    >
      {/* A scrolling bar draws its rule as a background, which stays in place while the tabs move. */}
      {md && !scroll && <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-[#d9d9d92e]" />}
      {tabs.map((tab) => {
        const isActive = tab === active;
        const isDisabled = disabled?.[tab] ?? false;
        const count = counts?.[tab];
        const badge = badges?.[tab];
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={isDisabled}
            onClick={() => onChange(tab)}
            className={cn(
              "relative shrink-0 flex flex-col transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
              md
                ? cn(
                    size === "panel" ? "h-[38px]" : item || card ? "h-[34px]" : "h-9",
                    "justify-between px-2 text-base font-medium",
                    card ? "leading-5" : "leading-6"
                  )
                : cn("gap-2 pt-2", isActive ? "text-xs font-medium leading-4" : "text-sm font-normal leading-5"),
              "whitespace-nowrap",
              isActive
                ? "text-white"
                : cn(item ? "text-[#a8a8a8]" : md ? "text-[#a8a8b2]" : "text-[#a8a8b3]", "enabled:hover:text-white")
            )}
          >
            <span className="flex items-center gap-2">
              {icons?.[tab]}
              {/* One text node, so the flex gap doesn't split "Upcoming" from "(22)". */}
              <span>{`${labels?.[tab] ?? tab}${count !== undefined ? ` (${count})` : ""}`}</span>
              {badge && (
                <span className="text-[11px] font-bold tracking-[1px] leading-normal px-[7px] py-[3px] max-sm:py-px rounded-full bg-[#2a2148] text-[#d9ccff] border border-[#4a3f7a]">
                  {badge}
                </span>
              )}
            </span>
            <span
              aria-hidden
              className={cn("h-0.5 w-full", !isActive && "invisible")}
              style={isActive ? { background: UNDERLINE[size] } : undefined}
            />
          </button>
        );
      })}
    </div>
  );
}
