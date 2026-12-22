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
        <span className="relative size-10 shrink-0 rounded-full bg-white overflow-hidden">
          <Image
            src={crest}
            alt=""
            width={28}
            height={29}
            // An uploaded logo is a remote (presigned) URL with no configured image host.
            unoptimized={crest.startsWith("http")}
            className="absolute left-1.5 top-[5.5px] w-7 h-[29px] object-contain"
          />
        </span>
        <span className="min-w-0 flex flex-col">
          <span className="text-base font-semibold leading-6 text-white truncate">{team.name}</span>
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
          <div role="listbox" aria-label="Team" className="flex flex-col gap-1 max-h-[320px] overflow-y-auto">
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
                    "flex flex-col gap-0.5 cursor-pointer",
                    active ? "bg-white/[0.06] font-semibold" : "hover:bg-white/[0.06]"
                  )}
                >
                  <span className="leading-5">{t.name}</span>
                  <span className="text-xs font-normal leading-4 text-[#ffffff99]">{`Coach ${t.headCoach}`}</span>
                </button>
              );
            })}
          </div>
        </FloatingPanel>
      )}
    </>
  );
}
