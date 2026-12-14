"use client";

import { CalendarClock, ClipboardList, Image as ImageIcon, Users, Video } from "lucide-react";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";
import TeamAvatar from "@/components/common/team-avatar";
import type { RequestDecision, RequestSummary } from "@/components/organization/fanhub-ai/item-summary";
import StatusChip from "@/components/organization/fanhub-ai/status-chip";
import { cn } from "@/utils/cn";

// An icon for what the request is for.
function TagIcon({ tag }: { tag: string }) {
  const props = { className: "size-3", "aria-hidden": true } as const;
  if (/video/i.test(tag)) return <Video {...props} />;
  if (/score/i.test(tag)) return <ClipboardList {...props} />;
  if (/fan wall|photo/i.test(tag)) return <ImageIcon {...props} />;
  if (/team|pool|official/i.test(tag)) return <Users {...props} />;
  return null;
}

interface RequestRowProps {
  request: RequestSummary;
  // Set when it can be ticked to answer with others.
  pick?: { checked: boolean; onToggle: () => void } | null;
  // Set when Accept / Reject apply (the newest reply, a request the backend says can be answered).
  onAnswer?: ((decision: RequestDecision) => void) | null;
}

// One request, of any requests list: who (photo or initials), what for, the game and when it was asked, then
// Accept / Reject while it waits; once answered, its status and the button that turns it over until the game is
// live; only its status once it can't change.
export default function RequestRow({ request, pick, onAnswer }: RequestRowProps) {
  const meta = [request.requested, ...request.extra].filter(Boolean).join(" · ");
  const waiting = request.decisions.length > 1;

  return (
    <li className="w-full flex flex-col sm:flex-row sm:items-center gap-3 rounded-[12px] border border-white/10 bg-white/[0.04] p-3.5">
      <span className="min-w-0 flex-1 flex items-start gap-3">
        {pick && (
          <Button
            size="icon"
            icon={<Checkbox variant="violet" checked={pick.checked} />}
            role="checkbox"
            aria-checked={pick.checked}
            aria-label={`Select ${request.name}`}
            onClick={pick.onToggle}
            className="size-9 -m-1.5 shrink-0 bg-transparent backdrop-blur-none hover:bg-white/10"
          />
        )}
        <TeamAvatar name={request.name} logo={request.avatarUrl} size={36} className="size-9" />
        <span className="min-w-0 flex-1 flex flex-col gap-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-semibold text-white break-words">{request.name}</span>
            {request.tag && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#8b6dff]/40 bg-[#8b6dff]/15 px-2 py-0.5 text-[11px] font-medium text-[#d9ccff]">
                <TagIcon tag={request.tag} />
                {request.tag}
              </span>
            )}
          </span>
          {request.note && <span className="text-xs text-white/75 break-words">{request.note}</span>}
          {request.game && (
            <span className="flex items-start gap-1 text-xs text-white/60">
              <CalendarClock className="size-3.5 shrink-0 mt-px" aria-hidden="true" />
              <span className="break-words">{request.game}</span>
            </span>
          )}
          {meta && <span className="text-[11px] text-white/45 break-words">{meta}</span>}
        </span>
      </span>
      {onAnswer ? (
        <span className={cn("shrink-0 flex items-center gap-2", pick ? "pl-[84px] sm:pl-0" : "pl-12 sm:pl-0")}>
          {!waiting && request.status && <StatusChip status={request.status} />}
          {request.decisions.includes("accept") && (
            <Button variant="cta" size="sm" label="Accept" onClick={() => onAnswer("accept")} className="h-9 px-5 text-sm" />
          )}
          {request.decisions.includes("reject") && (
            <Button size="sm" variant="outline" label="Reject" onClick={() => onAnswer("reject")} className="h-9 px-5 text-sm" />
          )}
        </span>
      ) : (
        request.status && (
          <span className="shrink-0 pl-12 sm:pl-0">
            <StatusChip status={request.status} />
          </span>
        )
      )}
    </li>
  );
}
