"use client";

import { useEffect, useState } from "react";
import EmptyState from "@/components/common/empty-state";
import FilterChips from "@/components/common/filter-chips";
import Loader from "@/components/common/loader";
import Pagination from "@/components/common/pagination";
import SearchInput from "@/components/common/search-input";
import Select from "@/components/common/select";
import LoadProblem from "@/components/sponsor/load-problem";
import { CARD, HINT } from "@/components/sponsor/styles";
import { loadGallery, problemOf } from "@/components/sponsor/templates/api";
import { GROUP_CHIPS, GROUP_NAME, TEMPLATE_SPORTS, type GroupChip } from "@/components/sponsor/templates/data";
import { cn } from "@/utils/cn";
import type { Paged, SponsorTemplate } from "@/utils/types/engagement-templates";

const SPORT_OPTIONS = [{ value: "", label: "All sports" }, ...TEMPLATE_SPORTS.map((s) => ({ value: s, label: s }))];

interface GalleryProps {
  onPick: (template: SponsorTemplate) => void;
}

// The templates Dime Droppers published, to pick one and make it the sponsor's own: by group, sport (a sport
// also finds the Multisport ones) and name.
export default function Gallery({ onPick }: GalleryProps) {
  const [group, setGroup] = useState<GroupChip>("");
  const [sport, setSport] = useState("");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loaded, setLoaded] = useState<{ key: string; list?: Paged<SponsorTemplate>; problem?: string } | null>(null);
  const [retries, setRetries] = useState(0);
  const key = [group, sport, search, page, retries].join("|");

  // The search waits until typing stops.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(typed);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [typed]);

  useEffect(() => {
    let gone = false;
    loadGallery({ group: group || undefined, sport: sport || undefined, search, page }).then((r) => {
      if (!gone) setLoaded({ key, list: r.data, problem: r.data ? undefined : problemOf(r) });
    });
    return () => {
      gone = true;
    };
  }, [group, sport, search, page, key]);

  const current = loaded?.key === key ? loaded : null;
  const list = current?.list;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <FilterChips
          options={GROUP_CHIPS}
          value={group}
          onChange={(v) => {
            setGroup(v);
            setPage(1);
          }}
          variant="pill"
          ariaLabel="Template group"
        />
        <div className="flex flex-wrap gap-3 items-end w-full sm:w-auto">
          <Select
            label="Sport"
            name="sport"
            value={sport}
            onChange={(e) => {
              setSport(e.target.value);
              setPage(1);
            }}
            options={SPORT_OPTIONS}
            variant="dark"
            labelClassName="sr-only"
            className="w-full sm:w-[200px]"
          />
          <SearchInput variant="dark" placeholder="Search templates" value={typed} onChange={(e) => setTyped(e.target.value)} className="w-full sm:w-[260px] h-12" />
        </div>
      </div>

      {current?.problem ? (
        <LoadProblem message={"Couldn't load the templates: " + current.problem} onRetry={() => setRetries((n) => n + 1)} />
      ) : !list ? (
        <Loader className="self-center my-16" />
      ) : !list.items.length ? (
        <EmptyState icon="/icons/icon-grid-20.svg" title="No templates here yet" description={group || sport || search ? "Try another group, sport or search." : "Dime Droppers hasn't published a template yet. Check back soon."} />
      ) : (
        <>
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            {list.items.map((t) => (
              // A clickable card (banner, name and facts), not an action button.
              <button key={t.id} type="button" onClick={() => onPick(t)} className={cn(CARD, "isolate group text-left rounded-[14px] overflow-hidden flex flex-col transition-colors hover:border-[#6a4be6] focus-visible:border-[#6a4be6] focus-visible:outline-none")}>
                <div className="relative aspect-video bg-[#0b0b0b]">
                  {t.previewUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- the template's banner as the server drew it (a signed media link)
                    <img src={t.previewUrl} alt="" loading="lazy" className="size-full object-cover" />
                  )}
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#141923] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Make it yours</span>
                </div>
                <div className="flex flex-col gap-1 p-4">
                  <span className="font-semibold text-white truncate">{t.name}</span>
                  <span className={HINT}>
                    {GROUP_NAME[t.group]} · {t.sport}
                  </span>
                  <span className="text-[13px] text-[#c9b8ff]">{t.slots.map((s) => s.name).join(" · ")}</span>
                </div>
              </button>
            ))}
          </div>
          {list.pagination.totalPages > 1 && <Pagination page={page} pageCount={list.pagination.totalPages} onChange={setPage} summary={`${list.pagination.total} templates`} />}
        </>
      )}
    </div>
  );
}
