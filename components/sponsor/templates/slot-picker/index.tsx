"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import Button from "@/components/common/button";
import CheckField from "@/components/common/check-field";
import Loader from "@/components/common/loader";
import Modal from "@/components/common/modal";
import ModalActions from "@/components/common/modal-actions";
import { EYEBROW, HINT, HINT_LINK, OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/components/sponsor/styles";
import { loadTargets, problemOf, publishDesign, updateDesign } from "@/components/sponsor/templates/api";
import { shortDate } from "@/components/sponsor/templates/data";
import { cn } from "@/utils/cn";
import { routes } from "@/utils/routes";
import type { DesignTarget, PublishResults, SponsorDesign } from "@/utils/types/engagement-templates";

// The one 409 that a redraw can't fix: the template is gone from the gallery.
const RETIRED = "This template is no longer offered";

interface SlotPickerProps {
  design: SponsorDesign;
  onClose: () => void;
  // After a publish that put at least one slot live, or after the banner was redrawn.
  onChanged: (design?: SponsorDesign) => void;
}

// The bought slots a design fits, to pick where it goes live. A slot that can't take it says why. The answer
// is 200 even when some slots are refused, so each slot's result is shown; a 409 for the whole request (a newer
// template version, or the logo changed) is fixed by redrawing the banner, which the sponsor sees first.
export default function SlotPicker({ design: initial, onClose, onChanged }: SlotPickerProps) {
  const [design, setDesign] = useState(initial);
  const [targets, setTargets] = useState<DesignTarget[] | null>(null);
  const [loadProblem, setLoadProblem] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  // The whole request was refused with 409 and a redraw can fix it.
  const [stale, setStale] = useState(false);
  const [results, setResults] = useState<PublishResults | null>(null);
  const [loads, setLoads] = useState(0);

  useEffect(() => {
    let gone = false;
    loadTargets(design.id).then((r) => {
      if (gone) return;
      if (r.data) setTargets(r.data);
      else setLoadProblem(problemOf(r));
    });
    return () => {
      gone = true;
    };
  }, [design.id, loads]);

  const toggle = (id: string, on: boolean) => setPicked((list) => (on ? [...list, id] : list.filter((x) => x !== id)));
  const nameOf = (t: DesignTarget) => [t.organization.name || "Organisation", t.event?.name].filter(Boolean).join(" · ");

  async function publish() {
    setBusy(true);
    setProblem("");
    const r = await publishDesign(design.id, picked);
    setBusy(false);
    if (!r.data) {
      setProblem(problemOf(r));
      setStale(r.status === 409 && r.message !== RETIRED);
      return;
    }
    setResults(r.data);
    if (r.data.live) onChanged();
  }

  // Redraws the banner on the template's newest version (and the current logo), then shows it.
  async function redraw() {
    setBusy(true);
    const r = await updateDesign(design.id, {});
    setBusy(false);
    if (!r.data) return setProblem(problemOf(r));
    setDesign(r.data);
    setStale(false);
    setProblem("");
    onChanged(r.data);
  }

  const targetOf = (id: string) => targets?.find((t) => t.orderLineId === id);

  return (
    <Modal isOpen onClose={onClose} title={results ? "Publish results" : "Choose slots"} variant="dark" className="max-w-[min(720px,calc(100vw-2rem))]">
      <div className="flex gap-4 items-center">
        {design.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- the banner the server drew (a signed media link)
          <img src={design.bannerUrl} alt="" className="w-[176px] shrink-0 aspect-video rounded-[8px] border border-[#222] object-cover max-sm:w-[120px]" />
        )}
        <div className="min-w-0">
          <div className="font-semibold text-white truncate">{design.template.name}</div>
          <div className={HINT}>
            {design.sponsorName} · {design.template.slots.map((s) => s.name).join(", ")}
          </div>
        </div>
      </div>

      {results ? (
        <ul className="w-full flex flex-col gap-3">
          {results.results.map((r) => {
            const t = targetOf(r.orderLineId);
            return (
              <li key={r.orderLineId} className="flex gap-3 items-start rounded-[10px] border border-[#222] bg-[#0b0b0b] p-3">
                {r.isLive ? <CheckCircle2 className="size-5 shrink-0 text-[#2ecc71]" /> : <XCircle className="size-5 shrink-0 text-[#f5a623]" />}
                <div className="min-w-0">
                  <div className="text-white">{t ? `${nameOf(t)} · ${t.slot.name}` : "Slot"}</div>
                  <div className={HINT}>{r.isLive && r.placement ? `Live until ${shortDate(r.placement.endsAt)}` : r.message}</div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : targets === null ? (
        loadProblem ? (
          <div className="flex flex-col gap-3 items-start">
            <p className="text-sm text-red-400">{loadProblem}</p>
            <Button label="Try again" size="compact" onClick={() => { setLoadProblem(""); setLoads((n) => n + 1); }} className={OUTLINE_BUTTON} />
          </div>
        ) : (
          <Loader className="self-center" />
        )
      ) : targets.length === 0 ? (
        <p className={HINT}>
          None of your running packages has a slot for this template.{" "}
          <Link href={routes.ui.sponsor.sponsorships} className={HINT_LINK}>
            Find a package
          </Link>{" "}
          with {design.template.slots.map((s) => s.name).join(" or ")}.
        </p>
      ) : (
        <div className="w-full flex flex-col gap-3">
          <span className={EYEBROW}>YOUR SLOTS</span>
          {targets.map((t) => (
            <div key={t.orderLineId} className={cn("rounded-[10px] border border-[#222] bg-[#0b0b0b] p-3", !t.isAvailable && "opacity-70")}>
              <CheckField
                id={"slot-" + t.orderLineId}
                checked={picked.includes(t.orderLineId)}
                onChange={(on) => toggle(t.orderLineId, on)}
                disabled={!t.isAvailable || busy}
                label={
                  <span className="flex flex-col">
                    <span className="text-white">
                      {nameOf(t)} · {t.slot.name}
                    </span>
                    <span className={HINT}>
                      {t.packageName}
                      {t.packageEndsAt ? ` · package ends ${shortDate(t.packageEndsAt)}` : ""}
                    </span>
                    {!t.isAvailable && <span className="text-[13px] text-[#f5a623]">{t.reason}{t.livePlacement ? ` (${t.livePlacement.templateName})` : ""}</span>}
                  </span>
                }
              />
            </div>
          ))}
        </div>
      )}

      {problem && <p className="w-full text-sm text-red-400">{problem}</p>}
      {stale && <p className={cn(HINT, "w-full")}>Update the banner to the latest version, check it above, then publish again.</p>}

      <ModalActions>
        <Button label={results ? "Done" : "Cancel"} variant="ghost" onClick={onClose} className={OUTLINE_BUTTON} fullWidth />
        {!results &&
          (stale ? (
            <Button label={busy ? "Updating…" : "Update banner"} onClick={redraw} disabled={busy} className={PRIMARY_BUTTON} fullWidth />
          ) : (
            <Button label={busy ? "Publishing…" : picked.length > 1 ? `Go live on ${picked.length} slots` : "Go live"} onClick={publish} disabled={busy || !picked.length} className={PRIMARY_BUTTON} fullWidth />
          ))}
      </ModalActions>
    </Modal>
  );
}
