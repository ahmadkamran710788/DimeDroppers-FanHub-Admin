"use client";

import { useEffect, useState } from "react";
import { Pencil, Rocket, Trash2 } from "lucide-react";
import Button from "@/components/common/button";
import ConfirmModal from "@/components/common/confirm-modal";
import EmptyState from "@/components/common/empty-state";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import StatusPill from "@/components/common/status-pill";
import LoadProblem from "@/components/sponsor/load-problem";
import { CARD, HINT, OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/components/sponsor/styles";
import { deleteDesign, loadDesigns, problemOf } from "@/components/sponsor/templates/api";
import { GROUP_NAME, shortDate } from "@/components/sponsor/templates/data";
import { cn } from "@/utils/cn";
import type { Paged, SponsorDesign } from "@/utils/types/engagement-templates";

interface MyDesignsProps {
  // Bumped by the page after a save or a publish, to load the list again.
  version: number;
  onEdit: (design: SponsorDesign) => void;
  onPublish: (design: SponsorDesign) => void;
  onBrowse: () => void;
}

// The sponsor's saved designs: the banner as drawn, where it is live, and whether the template moved on (a newer
// version to save again, or retired). Delete is refused while a design is live.
export default function MyDesigns({ version, onEdit, onPublish, onBrowse }: MyDesignsProps) {
  const [page, setPage] = useState(1);
  const [retries, setRetries] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; list?: Paged<SponsorDesign>; problem?: string } | null>(null);
  const [deleting, setDeleting] = useState<SponsorDesign | null>(null);
  const [deleteProblem, setDeleteProblem] = useState("");
  const key = [page, retries, version].join("|");

  useEffect(() => {
    let gone = false;
    loadDesigns(page).then((r) => {
      if (!gone) setLoaded({ key, list: r.data, problem: r.data ? undefined : problemOf(r) });
    });
    return () => {
      gone = true;
    };
  }, [page, key]);

  const current = loaded?.key === key ? loaded : null;
  const list = current?.list;

  async function remove() {
    if (!deleting) return false;
    const r = await deleteDesign(deleting.id);
    if (r.data === undefined && r.message) {
      setDeleteProblem(r.message);
      return false;
    }
    setRetries((n) => n + 1);
    return true;
  }

  if (current?.problem) return <LoadProblem message={"Couldn't load your designs: " + current.problem} onRetry={() => setRetries((n) => n + 1)} />;
  if (!list) return <Loader className="self-center my-16" />;
  if (!list.items.length)
    return (
      <EmptyState
        icon="/icons/icon-trophy-24.svg"
        title="No designs yet"
        description="Pick a template in the gallery, add your logo and colours, and save it."
        action={<Button label="Browse templates" onClick={onBrowse} className={cn(PRIMARY_BUTTON, "h-12 px-6 rounded-[10px]")} />}
      />
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {list.items.map((d) => (
          <article key={d.id} className={cn(CARD, "isolate rounded-[14px] overflow-hidden flex flex-col")}>
            <div className="relative aspect-video bg-[#0b0b0b]">
              {d.bannerUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- the design's banner as the server drew it (a signed media link)
                <img src={d.bannerUrl} alt="" loading="lazy" className="size-full object-cover" />
              )}
              <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                {d.livePlacements > 0 && <StatusPill label={`Live on ${d.livePlacements}`} color="bg-[#2ecc71]" />}
                {d.isTemplateRetired ? <StatusPill label="Template retired" color="bg-white/70" /> : d.hasNewerVersion && <StatusPill label="New version" color="bg-[#f5a623]" />}
              </div>
            </div>
            <div className="flex flex-col gap-1 p-4 flex-1">
              <span className="font-semibold text-white truncate">{d.template.name}</span>
              <span className={HINT}>
                {GROUP_NAME[d.template.group]} · {d.template.sport} · saved {shortDate(d.updatedAt)}
              </span>
              {d.hasNewerVersion && !d.isTemplateRetired && <span className="text-[13px] text-[#f5a623]">Dime Droppers updated this template. Save your design again to use the new version.</span>}
              {d.isTemplateRetired && <span className={HINT}>This template is no longer offered. What is live keeps running.</span>}
            </div>
            <div className="flex gap-2 p-4 pt-0">
              {!d.isTemplateRetired && <Button label="Edit" size="compact" icon={<Pencil className="size-4" />} onClick={() => onEdit(d)} className={OUTLINE_BUTTON} />}
              {!d.isTemplateRetired && <Button label="Go live" size="compact" icon={<Rocket className="size-4" />} onClick={() => onPublish(d)} className={PRIMARY_BUTTON} />}
              <Button
                size="icon"
                icon={<Trash2 className="size-4" />}
                aria-label={`Delete ${d.template.name} design`}
                title={d.livePlacements ? "Stop it on the Live tab before deleting it" : "Delete design"}
                disabled={d.livePlacements > 0}
                onClick={() => {
                  setDeleteProblem("");
                  setDeleting(d);
                }}
                className={cn(OUTLINE_BUTTON, "ml-auto size-10")}
              />
            </div>
          </article>
        ))}
      </div>
      {list.pagination.totalPages > 1 && <Pagination page={page} pageCount={list.pagination.totalPages} onChange={setPage} summary={`${list.pagination.total} designs`} />}

      <ConfirmModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete design?"
        message={deleteProblem || `Your ${deleting?.template.name ?? ""} design will be deleted. The template stays in the gallery.`}
        confirmLabel="Delete"
        busyLabel="Deleting…"
        onConfirm={remove}
        destructive
      />
    </div>
  );
}
