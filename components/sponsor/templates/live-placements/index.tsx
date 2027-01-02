"use client";

import { useEffect, useState } from "react";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import EmptyState from "@/components/common/empty-state";
import FilterChips from "@/components/common/filter-chips";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import StatusPill from "@/components/common/status-pill";
import LoadProblem from "@/components/sponsor/load-problem";
import { CARD, HINT, OUTLINE_BUTTON } from "@/components/sponsor/styles";
import { loadPlacements, problemOf, stopPlacement } from "@/components/sponsor/templates/api";
import { placementLabel, shortDate, STATUS_CHIPS, type StatusChip } from "@/components/sponsor/templates/data";
import { cn } from "@/utils/cn";
import type { Paged, TemplatePlacement } from "@/utils/types/engagement-templates";

// The pill's fill by status.
const PILL: Record<TemplatePlacement["status"], string> = { LIVE: "bg-[#2ecc71]", STOPPED: "bg-[#f5a623]", ENDED: "bg-white/60" };

interface LivePlacementsProps {
  version: number;
  onStopped: () => void;
}

// Where the sponsor's templates run or ran: one row per bought slot, with who stopped it when it stopped.
// A live one can be taken down; to change what is live, stop it and publish again.
export default function LivePlacements({ version, onStopped }: LivePlacementsProps) {
  const [status, setStatus] = useState<StatusChip>("");
  const [page, setPage] = useState(1);
  const [retries, setRetries] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; list?: Paged<TemplatePlacement>; problem?: string } | null>(null);
  const [stopping, setStopping] = useState<TemplatePlacement | null>(null);
  const [stopProblem, setStopProblem] = useState("");
  const key = [status, page, retries, version].join("|");

  useEffect(() => {
    let gone = false;
    loadPlacements(status || undefined, page).then((r) => {
      if (!gone) setLoaded({ key, list: r.data, problem: r.data ? undefined : problemOf(r) });
    });
    return () => {
      gone = true;
    };
  }, [status, page, key]);

  const current = loaded?.key === key ? loaded : null;
  const list = current?.list;

  async function stop() {
    if (!stopping) return false;
    const r = await stopPlacement(stopping.id);
    if (!r.data) {
      setStopProblem(problemOf(r));
      return false;
    }
    setRetries((n) => n + 1);
    onStopped();
    return true;
  }

  return (
    <div className="flex flex-col gap-5">
      <FilterChips
        options={STATUS_CHIPS}
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        variant="pill"
        ariaLabel="Placement status"
      />

      {current?.problem ? (
        <LoadProblem message={"Couldn't load where your templates run: " + current.problem} onRetry={() => setRetries((n) => n + 1)} />
      ) : !list ? (
        <Loader className="self-center my-16" />
      ) : !list.items.length ? (
        <EmptyState icon="/icons/icon-live-dot.svg" title={status ? "Nothing here" : "Nothing live yet"} description={status ? "Try another status." : "Save a design and choose the slots to put it live."} />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {list.items.map((p) => (
              <li key={p.id} className={cn(CARD, "isolate rounded-[12px] p-3 flex flex-wrap gap-4 items-center")}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the banner fans see (a backend link) */}
                <img src={p.bannerUrl} alt="" loading="lazy" className="w-[160px] aspect-video rounded-[8px] border border-[#222] object-cover max-sm:w-full" />
                <div className="min-w-0 flex-1 flex flex-col gap-1">
                  <span className="font-semibold text-white truncate">{p.templateName}</span>
                  <span className={HINT}>
                    {[p.organization.name || "Organisation", p.event?.name, p.slot.name].filter(Boolean).join(" · ")}
                  </span>
                  <span className={HINT}>
                    {shortDate(p.startsAt)} – {shortDate(p.stoppedAt || p.endsAt)}
                  </span>
                </div>
                <StatusPill label={placementLabel(p)} color={PILL[p.status]} />
                {p.status === "LIVE" && (
                  <Button
                    label="Stop"
                    size="compact"
                    onClick={() => {
                      setStopProblem("");
                      setStopping(p);
                    }}
                    className={OUTLINE_BUTTON}
                  />
                )}
              </li>
            ))}
          </ul>
          {list.pagination.totalPages > 1 && <Pagination page={page} pageCount={list.pagination.totalPages} onChange={setPage} summary={`${list.pagination.total} placements`} />}
        </>
      )}

      <ConfirmModal
        isOpen={!!stopping}
        onClose={() => setStopping(null)}
        title="Stop this template?"
        message={stopProblem || `${stopping?.templateName ?? "It"} comes down at ${stopping?.organization.name || "this organisation"} right away. You can publish a design on this slot again later.`}
        confirmLabel="Stop"
        busyLabel="Stopping…"
        onConfirm={stop}
        destructive
      />
    </div>
  );
}
