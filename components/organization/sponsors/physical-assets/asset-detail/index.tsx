"use client";

import { useRef } from "react";
import { ArrowLeft, CircleAlert, CircleCheck, ImageIcon } from "lucide-react";
import Button from "@/components/common/button";
import StatusPill from "@/components/common/status-pill";
import Textarea from "@/components/common/textarea";
import ArtworkTile from "@/components/organization/sponsors/physical-assets/artwork-tile";
import {
  ARTWORK_STATUS,
  PROGRESS_STEPS,
  shortDate,
  stepIndex,
  type ArtworkStatus,
  type SoldAsset,
} from "@/components/organization/sponsors/physical-assets/data";
import { CHANGE_NOTE_MAX } from "@/components/organization/sponsors/physical-assets/schema";
import { cn } from "@/utils/cn";

interface AssetDetailProps {
  assets: SoldAsset[];
  selected: SoldAsset;
  onSelect: (id: string) => void;
  onBack: () => void;
  changesOpen: boolean;
  onToggleChanges: () => void;
  note: string;
  noteError?: string;
  onNoteChange: (text: string) => void;
  onApprove: () => void;
  onSendChanges: () => void;
  onInstall: () => void;
  onRemind: () => void;
}

// The artwork status as a tinted pill; `large` in the side panel's header.
function ArtworkStatusPill({ status, large = false }: { status: ArtworkStatus; large?: boolean }) {
  const s = ARTWORK_STATUS[status];
  return (
    <StatusPill
      label={s.label}
      color={s.pill}
      className="h-auto px-2.5 py-1 whitespace-nowrap"
      textClassName={cn("font-bold tracking-[0.4px]", large ? "text-xs" : "text-[11px]", s.text)}
    />
  );
}

// One sold asset in full: the sponsor's artwork, where it is between bought and installed, and what the organisation
// can do next (approve or ask for changes, mark it installed, or remind the sponsor to upload). Every sold asset is
// listed beside it (under it on small screens) to switch between them.
export default function AssetDetail({
  assets,
  selected: a,
  onSelect,
  onBack,
  changesOpen,
  onToggleChanges,
  note,
  noteError,
  onNoteChange,
  onApprove,
  onSendChanges,
  onInstall,
  onRemind,
}: AssetDetailProps) {
  const asideRef = useRef<HTMLElement>(null);
  const step = stepIndex(a.status);

  // Open another asset, bringing its panel into view when its top is off screen (on small screens the panel sits
  // above the list, and on large ones the list is longer than the screen).
  function select(id: string) {
    onSelect(id);
    const top = asideRef.current?.getBoundingClientRect().top;
    if (top !== undefined && (top < 0 || top > window.innerHeight)) {
      asideRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  const facts: [string, string][] = [
    ["Sponsor", a.sponsor],
    ["Package", a.pkg],
    ["Bought", a.bought],
    ["Runs during", a.event],
    ["Size & material", a.spec],
    ...(a.installed ? ([["Installed", a.installed]] as [string, string][]) : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="text"
        label="Back to physical assets"
        icon={<ArrowLeft className="size-4" />}
        onClick={onBack}
        className="self-start text-[15px] text-[#9db0ff] hover:text-white"
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-5 items-start">
        <ul aria-label="Physical assets sold" className="flex flex-col gap-2.5 min-w-0">
          {assets.map((x) => {
            const on = x.id === a.id;
            return (
              <li key={x.id}>
                {/* A clickable row that opens this asset, not an action button. */}
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => select(x.id)}
                  className={cn(
                    "flex items-center gap-3.5 w-full p-3.5 rounded-xl text-left text-white border transition-colors cursor-pointer",
                    on ? "bg-[#141a35] border-[#7b93ff]" : "bg-surface-06 border-white/10 hover:bg-white/[0.08]"
                  )}
                >
                  <ArtworkTile asset={x} height={48} />
                  <span className="flex-1 min-w-0 flex flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold tracking-[0.6px] text-white/60 uppercase">{x.type}</span>
                      <ArtworkStatusPill status={x.status} />
                    </span>
                    <span className="text-[15px] font-semibold">{x.title}</span>
                    <span className="text-[13px] text-white/80">
                      Bought by <strong className="font-semibold">{x.sponsor}</strong>
                      {` · bought ${shortDate(x.bought)}`}
                    </span>
                    <span className="text-xs text-white/60 break-words">
                      {x.file
                        ? `${x.file} · uploaded ${shortDate(x.uploaded)}`
                        : `No artwork yet · due ${shortDate(x.due)}`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <aside
          ref={asideRef}
          aria-labelledby="pa-title"
          className="order-first lg:order-none scroll-mt-4 rounded-[8px] p-6 isolate bg-surface-06 min-w-0 flex flex-col gap-5 text-white"
        >
          <div className="flex flex-wrap justify-between items-start gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="text-xs font-bold tracking-[1px] text-white/60 uppercase">{`${a.type} · ${a.spec}`}</span>
              <h2 id="pa-title" className="font-display font-semibold text-[26px] leading-tight">
                {a.title}
              </h2>
              <span className="text-sm text-white/80">{`${a.sponsor} · ${a.pkg}`}</span>
            </div>
            <ArtworkStatusPill status={a.status} large />
          </div>

          <ol aria-label="Progress" className="flex gap-1.5">
            {PROGRESS_STEPS.map((label, i) => {
              const done = i <= step;
              return (
                <li key={label} className="flex-1 min-w-0 flex flex-col gap-1.5" aria-current={i === step ? "step" : undefined}>
                  <span
                    className={cn(
                      "block h-1 rounded-full",
                      !done ? "bg-white/10" : a.status === "changes" && i === 1 ? "bg-orange-500" : "bg-[#7b93ff]"
                    )}
                  />
                  <span className={cn("text-xs", done ? "text-white" : "text-white/40")}>{label}</span>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-bold tracking-[1px] text-white/60">SPONSOR’S ARTWORK</span>
            {a.file ? (
              <>
                <div className="rounded-xl border border-white/10 p-5 flex items-center justify-center bg-[image:repeating-conic-gradient(#14171d_0%_25%,#0f1217_0%_50%)] bg-[length:20px_20px] bg-center">
                  <ArtworkTile asset={a} />
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-white/80">
                  <strong className="font-semibold break-all">{a.file}</strong>
                  <span className="text-white/60">{a.meta}</span>
                  <span className="text-white/60">{`Uploaded ${a.uploaded}`}</span>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {(a.checks ?? []).map((c) => (
                    <li key={c.text} className="flex items-center gap-2 text-[13px] text-white/80">
                      {c.ok ? (
                        <CircleCheck aria-hidden className="size-5 shrink-0 text-green-300" />
                      ) : (
                        <CircleAlert aria-hidden className="size-5 shrink-0 text-amber-300" />
                      )}
                      <span>
                        <span className="sr-only">{c.ok ? "Passed: " : "Needs a look: "}</span>
                        {c.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-white/25 p-7 flex flex-col items-center gap-2 text-center">
                <ImageIcon aria-hidden className="size-7 text-white/60" strokeWidth={1.6} />
                <span className="font-semibold">No artwork uploaded yet</span>
                <span className="text-[13px] text-white/60">
                  {`Artwork is due ${a.due ?? ""}.${a.reminded ? ` You reminded ${a.sponsor} ${a.reminded}.` : ""}`}
                </span>
              </div>
            )}
          </div>

          {a.status === "changes" && a.note && (
            <div className="rounded-[10px] border border-yellow-800 bg-[#2b1d05] text-amber-200 px-3.5 py-3 text-sm leading-normal">
              <strong className="font-semibold">Changes you requested:</strong> {a.note}
            </div>
          )}

          <dl className="m-0 grid grid-cols-[minmax(110px,180px)_1fr] gap-x-4 gap-y-2 text-sm border-t border-white/10 pt-4">
            {facts.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-white/60">{k}</dt>
                <dd className="m-0 break-words">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
            {a.status === "review" && (
              <>
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="cta" label="Approve artwork" onClick={onApprove} />
                  <Button variant="outline" label="Request changes" aria-expanded={changesOpen} onClick={onToggleChanges} />
                </div>
                {changesOpen && (
                  <div className="flex flex-col gap-3">
                    <Textarea
                      label="What should the sponsor fix?"
                      name="pa-note"
                      rows={3}
                      maxLength={CHANGE_NOTE_MAX}
                      value={note}
                      onChange={(e) => onNoteChange(e.target.value)}
                      placeholder="e.g. Keep a 2-inch margin around the logo so it isn’t cut off when we hem the banner."
                      error={noteError}
                      labelClassName="text-sm font-semibold"
                      fieldClassName="text-sm"
                    />
                    <Button
                      variant="primary"
                      label={`Send to ${a.sponsor}`}
                      onClick={onSendChanges}
                      disabled={!note.trim()}
                      className="self-start bg-orange-500 text-orange-950 font-semibold"
                    />
                  </div>
                )}
              </>
            )}
            {a.status === "approved" && (
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  label="Mark as installed"
                  onClick={onInstall}
                  className="bg-green-500 text-green-950 font-bold"
                />
                <span className="text-[13px] text-white/60">
                  {`Do this once it’s printed and up at the venue. ${a.sponsor} gets notified.`}
                </span>
              </div>
            )}
            {(a.status === "awaiting" || a.status === "changes") && (
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="outline" label={`Remind ${a.sponsor} to upload`} onClick={onRemind} />
                <span className="text-[13px] text-white/60">
                  {a.status === "changes" ? "Waiting for a new upload with your changes." : `Due ${a.due ?? ""}.`}
                </span>
              </div>
            )}
            {a.status === "installed" && (
              <span className="text-sm text-green-300">{`Installed ${a.installed ?? ""}. Nothing else to do.`}</span>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
