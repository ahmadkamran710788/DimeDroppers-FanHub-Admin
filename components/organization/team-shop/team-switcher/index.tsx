"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import FloatingPanel, { MENU_ITEM } from "@/components/common/floating-panel";
import type { Team } from "@/components/organization/teams/data";
import { useSetup } from "@/context/setup";
import { cn } from "@/utils/cn";
import { FALLBACK_CREST } from "@/utils/constants/fallback-crest";

interface TeamSwitcherProps {
  teams: readonly Team[];
  value: string;
  onChange: (teamId: string) => void;
  className?: string;
}

// The team crest on a white disc. Figma's 40px one (the switcher) holds a 28x29 crest 6px in and 5.5px down; the
// list rows use the same at 32px.
function Crest({ src, size }: { src: string; size: 40 | 32 }) {
  const big = size === 40;
  return (
    <span className={cn("relative shrink-0 rounded-full bg-white overflow-hidden", big ? "size-10" : "size-8")}>
      <Image
        src={src}
        alt=""
        width={big ? 28 : 22}
        height={big ? 29 : 23}
        // An uploaded logo is a remote (presigned) URL with no configured image host.
        unoptimized={src.startsWith("http")}
        className={cn("absolute object-contain", big ? "left-1.5 top-[5.5px] w-7 h-[29px]" : "left-[5px] top-[4.5px] w-[22px] h-[23px]")}
      />
    </span>
  );
}

// Figma "Team switcher": the team's crest on a 40px white disc, its name and head coach, and a chevron. A hover
// (or the open list) turns the 1px border white. Picking a team shows that team's shop.
export default function TeamSwitcher({ teams, value, onChange, className }: TeamSwitcherProps) {
  const { savedSchool } = useSetup();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const team = teams.find((t) => t.id === value) ?? teams[0];
  // The sample teams have no logos of their own, so they wear the organization's crest.
  const crest = savedSchool?.logoUrl || FALLBACK_CREST;

  if (!team) return null;
  return (
    <>
      {/* A clickable team row (opens the team list), not an action button. */}
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Team: ${team.name}, Coach ${team.headCoach}`}
        onClick={() => (open ? close() : setOpen(true))}
        className={cn(
          "max-w-full min-w-0 flex items-center gap-3 pl-2 pr-4 py-2 rounded-[12px] bg-[#ffffff14] border text-left cursor-pointer transition-colors",
          open ? "border-white" : "border-[#ffffff1f] hover:border-white",
          className
        )}
      >
        <Crest src={crest} size={40} />
        <span className="min-w-0 flex flex-col">
          <span className="text-base font-semibold leading-6 text-white sm:truncate">{team.name}</span>
          <span className="text-xs leading-[19px] text-[#ffffff99] truncate">{`Coach ${team.headCoach}`}</span>
        </span>
        <Image
          src="/icons/icon-chevron-down-24.svg"
          alt=""
          width={24}
          height={24}
          className={cn("size-6 shrink-0 transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <FloatingPanel anchorRef={triggerRef} onClose={close} align="start" offset={8}>
          {/* The same panel and rows as the row Actions menu; a long list scrolls with the app's thin 4px bar
              (panel-scroll), not the browser's grey one. */}
          <div role="listbox" aria-label="Team" className="flex flex-col gap-1 max-h-[320px] overflow-y-auto overscroll-contain panel-scroll">
            {teams.map((t) => {
              const active = t.id === team.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    close();
                    if (!active) onChange(t.id);
                  }}
                  className={cn(
                    MENU_ITEM,
                    // shrink-0: in the height-capped list the two-line rows keep their 61px instead of squeezing to 40.
                    "shrink-0 flex items-center gap-3 cursor-pointer",
                    active ? "bg-white/[0.06]" : "hover:bg-white/[0.06]"
                  )}
                >
                  <Crest src={crest} size={32} />
                  {/* Menu rows' Inter Regular 14/20; the picked team in Semi Bold. */}
                  <span className="min-w-0 flex flex-col gap-0.5">
                    <span className={cn("truncate leading-5", active && "font-semibold")}>{t.name}</span>
                    <span className="truncate text-xs leading-[19px] text-[#ffffff99]">{`Coach ${t.headCoach}`}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </FloatingPanel>
      )}
    </>
  );
}
