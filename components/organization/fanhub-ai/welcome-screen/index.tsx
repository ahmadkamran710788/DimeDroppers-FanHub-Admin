"use client";

import { useState } from "react";
import { CalendarDays, ChartColumn, Sparkles, Ticket, Users, type LucideIcon } from "lucide-react";
import { useAuth } from "@/context/auth";
import { useSetup } from "@/context/setup";
import { useCommandCenterOverview } from "@/components/organization/command-center/use-command-center-overview";
import { cn } from "@/utils/cn";

// The shortcuts of a new chat: each sends its prompt as the first message.
const SHORTCUTS: { icon: LucideIcon; label: string; prompt: string }[] = [
  { icon: CalendarDays, label: "Tomorrow’s games", prompt: "What games do we have tomorrow?" },
  { icon: Users, label: "Review requests", prompt: "Show the scorekeeper and videographer requests waiting for me" },
  { icon: Ticket, label: "Sell tickets", prompt: "I want to sell tickets for a game" },
  { icon: ChartColumn, label: "How are we doing?", prompt: "Give me an overview of how we're doing" },
];

const greetingFor = (hour: number) => (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");

const money = (amount: number) => amount.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

interface WelcomeScreenProps {
  onPick: (prompt: string) => void;
  disabled: boolean;
}

// A new chat: a greeting with the organization's name, where things stand today (from the Command Center
// overview; left out when it can't be read) and shortcuts to start from.
export default function WelcomeScreen({ onPick, disabled }: WelcomeScreenProps) {
  const { org } = useAuth();
  const { savedSchool } = useSetup();
  const [greeting] = useState(() => greetingFor(new Date().getHours()));
  const { overview } = useCommandCenterOverview();
  const name = savedSchool?.name || org?.name;

  const tiles = overview
    ? [
        {
          label: "Games today",
          value: overview.cards.games.today.toLocaleString("en-US"),
          note: overview.cards.games.live
            ? `${overview.cards.games.live} live now`
            : overview.cards.games.startingSoon
              ? `${overview.cards.games.startingSoon} starting soon`
              : "None live right now",
          tone: overview.cards.games.live ? "text-[#ff8ad9]" : "text-white/60",
        },
        {
          label: "Requests waiting",
          value: (overview.readiness.pendingScorekeeperRequests + overview.readiness.pendingVideographerRequests).toLocaleString("en-US"),
          note: "Scorekeepers and video",
          tone:
            overview.readiness.pendingScorekeeperRequests + overview.readiness.pendingVideographerRequests > 0
              ? "text-[#ffc999]"
              : "text-white/60",
        },
        {
          label: "Tickets sold",
          value: overview.cards.tickets.sold.toLocaleString("en-US"),
          note: `${money(overview.cards.tickets.grossUsd)} in sales`,
          tone: "text-white/60",
        },
        {
          label: "Followers",
          value: overview.cards.followers.total.toLocaleString("en-US"),
          note: `+${overview.cards.followers.addedLast30Days.toLocaleString("en-US")} in 30 days`,
          tone: overview.cards.followers.addedLast30Days > 0 ? "text-[#a3e3a5]" : "text-white/60",
        },
      ]
    : [];

  return (
    <div className="m-auto w-full max-w-[640px] flex flex-col items-center gap-5 text-center">
      <span className="size-14 rounded-full bg-[#2a2148] border border-[#8b6dff]/50 flex items-center justify-center">
        <Sparkles className="size-6 text-[#d9ccff]" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1.5">
        <h4 className="text-xl font-bold text-white">{name ? `${greeting}, ${name}` : greeting}</h4>
        <p className="text-sm text-white/65">
          Here’s where things stand. Ask me anything, or pick a shortcut. Nothing changes until you confirm.
        </p>
      </div>

      {tiles.length > 0 && (
        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {tiles.map((tile) => (
            <div key={tile.label} className="min-w-0 rounded-[12px] border border-white/10 bg-black/25 p-3 text-left flex flex-col gap-0.5">
              <span className="text-[11px] font-medium text-white/60">{tile.label}</span>
              <span className="text-2xl font-bold leading-tight text-white tabular-nums">{tile.value}</span>
              <span className={cn("text-[11px] break-words", tile.tone)}>{tile.note}</span>
            </div>
          ))}
        </div>
      )}

      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {SHORTCUTS.map(({ icon: Icon, label, prompt }) => (
          // A whole clickable shortcut card, not an action button.
          <button
            key={label}
            type="button"
            onClick={() => onPick(prompt)}
            disabled={disabled}
            className="min-h-[88px] rounded-[12px] border border-white/15 bg-white/[0.04] p-3 text-left flex flex-col gap-2 transition-colors hover:border-[#8b6dff]/60 hover:bg-white/[0.07] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon className="size-4 text-[#d9ccff]" aria-hidden="true" />
            <span className="text-sm font-semibold text-white">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
